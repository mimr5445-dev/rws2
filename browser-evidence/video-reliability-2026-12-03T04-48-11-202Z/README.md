# Intermediate failed browser test (historical)

`failure.json` records an assertion failure in the browser harness, run concurrently with full CPU-intensive tests: wall-clock samples of HTML video playback were identical (`changed: 0`). `extract.png` is an independently decoded first frame of the produced video. The final harness instead compares independently decoded first and last encoded frames via QA-only FFmpeg and passed in later isolated runs. This is not evidence of physical device or production acceptance.
