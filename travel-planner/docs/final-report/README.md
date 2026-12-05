# 최종 결과 보고 자료 (2026-12)

- `bopok-final-report.pptx` — 발표 자료 24장 (기획–개발–실증–확장–제출, 시연 영상 포함)
- `bopok-demo.mp4` — 시연 영상 (32초): 시작 → 조건 고르기 → 일정 3개 → 무장애 정보 → 3D → 실내 안내
- `shots/`, `extra/` — 실제 앱에서 찍은 서비스 화면
- `build-report.js` — 발표 자료 만들기 (`node build-report.js <이 폴더> <그림 폴더>`, pptxgenjs·react-icons·sharp 필요)
- `tools/make-assets.py` — 배경(노을·강원 능선)과 폰 틀 그림 만들기 (`python3 tools/make-assets.py shots <그림 폴더>`)
- `tools/make-video.py` — 시연 영상 만들기 (화면 + 3D 녹화, 자막, ffmpeg 필요)

저장소(공개): https://github.com/hundol047/MY-AI-LAB · 웹: https://hundol047.github.io/MY-AI-LAB/
