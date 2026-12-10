# 钟室救援镜头 · 制作素材

本目录保存游戏序幕的起始低头姿势、接绳姿势、双语字幕和两份声音试听。游戏采用 Alan 的自然语速版本。两条试听读相同台词，以模型原生语速合成，然后在句意结束处加入停顿。Ryan 使用美式英语，Alan 使用英式英语。两条音轨分别进行响度归一化。

首帧里两人都低着头，守钟人靠窗的手放在膝盖上。窗洞留空，给稍后飞入的救援绳留出清晰的运动路径。

## 两段动作

1. 0–5 秒。钟声响起，孩子先抬眼，抬起头。守钟人慢半拍跟上，转脸望向画面左侧的窗口。机位保持稳定，两人的脸和靠窗的手都在画内。
2. 5–15 秒。以上一段末帧继续。绳圈从左窗飞入，两人的目光跟随它。守钟人从膝上抬起右手，肩和肘向前，手掌迎向绳圈，手指闭合。绳子吃紧时，他的手臂回收，身体向后稳住，另一只手仍护住孩子。

验收时逐帧核对绳子进入、眼神跟随、手掌接触、合指和承重五个时刻。配音、钟声及中英文字幕在生成画面之后合成。

音色来源为 [Ryan 模型卡](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ryan/medium/MODEL_CARD) 和 [Alan 模型卡](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_GB/alan/medium/MODEL_CARD)。首帧依据现有游戏美术生成。

## 本地生成与剪辑

使用 Wan 2.2 TI2V-5B Q4_K_M、UMT5 XXL Q4_K_M 和 Wan 2.2 VAE，在 RTX 5070 的 Vulkan 后端推理。工作镜头尺寸为 640 × 352，使用 Euler、20 步、flow shift 3，以低头姿态和握绳姿态控制关键镜头的起点和终点。剪辑分别选取灰港水面、两人抬头、绳子飞入、守钟人伸手和拉绳的素材，配音和字幕在同一条 15 秒时间线上混合。发布的 MP4 为 1280 × 720、24 fps。

回合播报同样使用 Alan。音色保留原始音高与语速，通过意群间的停顿控制节奏。

模型及运行程序来源见 [Wan 视频模型](https://huggingface.co/QuantStack/Wan2.2-TI2V-5B-GGUF)、[文本编码器](https://huggingface.co/city96/umt5-xxl-encoder-gguf) 及 [stable-diffusion.cpp](https://github.com/leejet/stable-diffusion.cpp)。

### 接绳动作修订

6.75 秒起用 104 帧展示手掌张开、绳落掌心、四指收拢和拇指锁紧。手势参考保存在 hand-poses.png。随后的 94 帧让守钟人重心下沉、身体后仰，绳子随受力绷紧。动作由本地 Wan 模型在姿势引导下生成。回到双人镜头后，在补帧完成的画面上跟踪并合成两人的原画面部，以保留五官。全片 24 fps，沿用原混音和双语字幕时间轴。
