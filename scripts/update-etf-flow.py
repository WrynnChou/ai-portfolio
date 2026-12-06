"""Collect a rolling share history plus six sessions for the five-day flow view."""
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime
from decimal import Decimal
from pathlib import Path
from zoneinfo import ZoneInfo
import json
import time

DATA = Path(__file__).resolve().parents[1] / 'public/projects/etf-flow/data.js'
PREFIX = 'globalThis.etfSnapshot = '
HISTORY_SESSIONS = 60


def fetch(call, **kwargs):
    """Transient outages are common; a failed batch must never replace valid data."""
    for attempt in range(3):
        try:
            frame = call(**kwargs)
            if frame.empty:
                raise ValueError(f'Empty response from {call.__name__} ({kwargs})')
            return frame
        except Exception:
            if attempt == 2:
                raise
            time.sleep(3 * (attempt + 1))


def decimal(value):
    number = Decimal(str(value).replace(',', ''))
    if not number.is_finite() or number <= 0:
        raise ValueError(f'Invalid market value: {value}')
    return number


def trading_window(rows, today):
    eligible = sorted({date.fromisoformat(str(row)[:10]) for row in rows if str(row)[:10] <= today.isoformat()})
    if len(eligible) < 6:
        raise ValueError('Trading calendar has fewer than six observations')
    # A stale calendar must not silently pass as a holiday for an entire week.
    if (today - eligible[-1]).days > 10:
        raise ValueError(f'Trading calendar is stale: {eligible[-1]}')
    return eligible[-HISTORY_SESSIONS:]


def build_snapshot(previous, sessions, share_rows, nav_rows):
    dates = [day.isoformat() for day in sessions]
    funds, market = [], {}
    for group, name, code, *_ in previous['funds']:
        # Missing any one fund or date aborts publication instead of treating it as zero.
        shares = [decimal(share_rows[day, code]) for day in dates]
        navs = [decimal(nav_rows[day, code]) for day in dates[1:]]
        flows = []
        market[code] = []
        for before, after, nav in zip(shares, shares[1:], navs):
            delta = after - before
            flows.append(float(delta * nav / Decimal(100_000_000)))
            market[code].append({'shares': float(after), 'delta': float(delta), 'nav': float(nav)})
        funds.append([group, name, code, flows, float(shares[-1] / Decimal(100_000_000))])
    return {'dates': dates[1:], 'funds': funds, 'market': market, 'source': '沪深交易所份额 / 天天基金净值'}


def main():
    import akshare as ak

    today = datetime.now(ZoneInfo('Asia/Shanghai')).date()
    previous = json.loads(DATA.read_text(encoding='utf-8').removeprefix(PREFIX).strip().removesuffix(';'))
    calendar = fetch(ak.calendar_trade_date_hist_sina)
    history = trading_window(calendar['trade_date'], today)
    sessions = history[-6:]
    history_dates = [day.isoformat() for day in history]
    latest = sessions[-1].isoformat()
    if latest < previous['dates'][-1]:
        raise ValueError('Trading calendar would roll back the published snapshot')
    if previous.get('history', {}).get('dates') == history_dates and latest == previous['dates'][-1]:
        print(f'Already current: {latest}')
        return

    def compact(day):
        return day.strftime('%Y%m%d')

    start, end = compact(history[0]), compact(sessions[-1])
    nav_start = compact(sessions[1])
    sse_codes = {row[2] for row in previous['funds'] if not row[2].startswith('15')}
    szse_codes = {row[2] for row in previous['funds'] if row[2].startswith('15')}
    codes = sorted(sse_codes | szse_codes)
    dates_in_window = set(history_dates)
    saved_history = previous.get('history', {})
    # Cached observations cover most dates after the first backfill. Fetch only gaps.
    shares = {
        (day, code): decimal(value)
        for code in codes
        for day, value in zip(saved_history.get('dates', []), saved_history.get('shares', {}).get(code, []))
        if day in dates_in_window
    }
    navs = {}

    def sse_day(day):
        observed_date = day.isoformat()
        frame = fetch(ak.fund_etf_scale_sse, date=compact(day))
        return {
            (observed_date, str(row['基金代码'])): decimal(row['基金份额'])
            for row in frame.to_dict('records')
            if str(row['基金代码']) in sse_codes and str(row['统计日期'])[:10] == observed_date
        }

    missing_sse = [day for day in history if any((day.isoformat(), code) not in shares for code in sse_codes)]
    # Bounded parallelism keeps the initial backfill short without flooding the exchange.
    with ThreadPoolExecutor(max_workers=4) as executor:
        for observations in executor.map(sse_day, missing_sse):
            shares.update(observations)

    if any((day, code) not in shares for day in history_dates for code in szse_codes):
        frame = fetch(ak.fund_scale_daily_szse, start_date=start, end_date=end, symbol='ETF')
        for row in frame.to_dict('records'):
            code, observed = str(row['基金代码']), str(row['日期'])[:10]
            if code in szse_codes and observed in dates_in_window:
                shares[observed, code] = decimal(row['基金份额'])
    for code in codes:
        frame = fetch(ak.fund_exchange_nav_hist_em, fund=code, start_date=nav_start, end_date=end)
        for record in frame.to_dict('records'):
            navs[str(record['净值日期'])[:10], code] = record['单位净值']

    snapshot = build_snapshot(previous, sessions, shares, navs)
    # Require a complete date-by-fund matrix before replacing the published snapshot.
    snapshot['history'] = {
        'dates': history_dates,
        'shares': {code: [float(shares[day, code]) for day in history_dates] for code in codes},
    }
    if latest == previous['dates'][-1]:
        # On the bootstrap date the independently sourced closing shares should agree.
        for saved, fetched in zip(previous['funds'], snapshot['funds']):
            if abs(saved[4] - fetched[4]) > 0.05:
                raise ValueError(f'Closing shares disagree for {saved[2]}: {saved[4]} vs {fetched[4]}')
    temporary = DATA.with_suffix('.tmp')
    temporary.write_text(PREFIX + json.dumps(snapshot, ensure_ascii=False, indent=2) + ';\n', encoding='utf-8')
    temporary.replace(DATA)
    print(f'Collected {len(snapshot["funds"])} ETFs through {latest}')


if __name__ == '__main__':
    main()
