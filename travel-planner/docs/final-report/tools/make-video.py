"""시연 영상 만들기: 실제 앱 화면(고화질 스크린샷) + 실제 3D 녹화, 단계 자막, 30초 남짓."""
import glob, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

S = sys.argv[1]; OUT = sys.argv[2]
W, H = 780, 1688
FONT_B = "/usr/share/fonts/truetype/nanum/NanumSquareB.ttf"
FONT_EB = "/usr/share/fonts/truetype/nanum/NanumSquareEB.ttf" if os.path.exists("/usr/share/fonts/truetype/nanum/NanumSquareEB.ttf") else FONT_B
TMP = os.path.join(S, "vbuild"); os.makedirs(TMP, exist_ok=True)
for f in glob.glob(os.path.join(TMP, "*")): os.remove(f)
NAVY = (15, 27, 61); CORAL = (242, 120, 75)

def caption_layer(step, text):
    """아래쪽 자막: 둥근 남색 판 + 주황 단계 번호 + 흰 글자"""
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    f = ImageFont.truetype(FONT_B, 38); fs = ImageFont.truetype(FONT_EB, 30)
    tw = d.textlength(text, font=f)
    bw = int(tw + (150 if step else 80)); bx = (W - bw) // 2; by = H - 210
    d.rounded_rectangle([bx, by, bx + bw, by + 96], radius=48, fill=NAVY + (235,))
    x = bx + 40
    if step:
        d.ellipse([x - 8, by + 22, x + 44, by + 74], fill=CORAL)
        d.text((x + 18, by + 48), str(step), font=fs, fill="white", anchor="mm"); x += 70
    d.text((x, by + 48), text, font=f, fill="white", anchor="lm")
    return layer

def still(src, step, text, dur, idx):
    im = Image.open(src).convert("RGB").resize((W, H), Image.LANCZOS)
    im = Image.alpha_composite(im.convert("RGBA"), caption_layer(step, text)).convert("RGB")
    p = os.path.join(TMP, f"s{idx:02d}.png"); im.save(p)
    out = os.path.join(TMP, f"seg{idx:02d}.mp4")
    # 아주 살짝 확대되는 움직임 + 앞뒤 0.2초 페이드
    frames = int(dur * 30)
    vf = f"scale={W*2}:{H*2},zoompan=z='min(zoom+0.0006,1.04)':d={frames}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s={W}x{H}:fps=30,fade=t=in:st=0:d=0.2,fade=t=out:st={dur-0.2}:d=0.2,format=yuv420p"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-loop", "1", "-i", p, "-t", str(dur), "-vf", vf, "-c:v", "libx264", "-preset", "medium", "-crf", "22", out], check=True)
    return out

def clip(src, start, end, speed, step, text, idx):
    cap = os.path.join(TMP, f"cap{idx:02d}.png"); caption_layer(step, text).save(cap)
    out = os.path.join(TMP, f"seg{idx:02d}.mp4")
    dur = (end - start) / speed
    # 녹화는 390x844 화면이 왼쪽 위에 담겨 있어 잘라서 2배로
    fc = (f"[0:v]trim={start}:{end},setpts=(PTS-STARTPTS)/{speed},crop=390:844:0:0,scale={W}:{H}:flags=lanczos,fps=30[v];"
          f"[v][1:v]overlay=0:0,fade=t=in:st=0:d=0.2,fade=t=out:st={dur-0.2:.2f}:d=0.2,format=yuv420p[o]")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-loop", "1", "-i", cap, "-filter_complex", fc, "-map", "[o]", "-t", f"{dur:.2f}", "-c:v", "libx264", "-preset", "medium", "-crf", "22", out], check=True)
    return out

def end_card(idx, dur=2.6):
    im = Image.new("RGB", (W, H), NAVY); d = ImageDraw.Draw(im)
    # 노을빛 원 + 산 능선 (앱 아이콘 모티프)
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0)); g = ImageDraw.Draw(glow)
    g.ellipse([W//2 - 260, 520, W//2 + 260, 1040], fill=CORAL + (90,)); glow = glow.filter(ImageFilter.GaussianBlur(60))
    im = Image.alpha_composite(im.convert("RGBA"), glow).convert("RGB"); d = ImageDraw.Draw(im)
    d.ellipse([W//2 - 90, 690, W//2 + 90, 870], fill=CORAL)
    d.polygon([(0, 980), (180, 820), (300, 900), (470, 740), (620, 880), (780, 800), (780, 1100), (0, 1100)], fill=(52, 71, 154))
    d.polygon([(0, 1060), (220, 930), (400, 1010), (560, 920), (780, 1000), (780, 1200), (0, 1200)], fill=(32, 46, 110))
    d.text((W//2, 1300), "보폭", font=ImageFont.truetype(FONT_EB, 96), fill="white", anchor="mm")
    d.text((W//2, 1410), "걸음이 불편해도, 휠체어로도", font=ImageFont.truetype(FONT_B, 40), fill=(220, 226, 245), anchor="mm")
    d.text((W//2, 1500), "github.com/hundol047/MY-AI-LAB", font=ImageFont.truetype(FONT_B, 30), fill=CORAL, anchor="mm")
    p = os.path.join(TMP, f"s{idx:02d}.png"); im.save(p)
    out = os.path.join(TMP, f"seg{idx:02d}.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-loop", "1", "-i", p, "-t", str(dur), "-vf", f"fps=30,fade=t=in:st=0:d=0.3,format=yuv420p", "-c:v", "libx264", "-crf", "22", out], check=True)
    return out

F = os.path.join(S, "vframes"); V3 = glob.glob(os.path.join(S, "v3d", "*.webm"))[0]
segs = [
    still(f"{F}/a01.png", 0, "로그인 없이 바로 시작", 2.0, 1),
    still(f"{F}/a02.png", 1, "말하거나, 직접 골라서", 2.0, 2),
    still(f"{F}/a04.png", 1, "강릉 · 부모님과 · 휠체어", 2.3, 3),
    still(f"{F}/a05.png", 2, "검증된 일정 3개 비교", 2.3, 4),
    still(f"{F}/a07.png", 3, "장소마다 무장애 정보 · 공식 표시", 2.8, 5),
    still(f"{F}/a08.png", 3, "휠체어 이동 도움 · 전화 안내", 2.5, 6),
    still(f"{F}/a09.png", 3, "가이드가 공식 자료로 답해요", 2.5, 7),
    clip(V3, 4.5, 31.0, 3.0, 4, "3D로 경사·화장실 미리 보기", 8),
    clip(V3, 32.0, 39.6, 1.6, 5, "실내 길 안내 (공식 조사)", 9),
    end_card(10),
]
lst = os.path.join(TMP, "list.txt")
open(lst, "w").write("".join(f"file '{s}'\n" for s in segs))
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-pix_fmt", "yuv420p", "-movflags", "+faststart", OUT], check=True)
print("ok", OUT)
