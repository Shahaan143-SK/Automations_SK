import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path
from typing import Dict, Tuple

from flask import Flask, jsonify, render_template, request
from yt_dlp import YoutubeDL

from Script import transcribe_audio

app = Flask(__name__)

FFMPEG_BIN = os.getenv("FFMPEG_BIN", "ffmpeg")
DOWNLOAD_ROOT = Path(app.root_path) / "downloads"
DOWNLOAD_ROOT.mkdir(parents=True, exist_ok=True)


def _download_audio(video_url: str, workdir: Path) -> Path:
    ydl_opts = {
        "outtmpl": str(workdir / "%(title)s.%(ext)s"),
        "format": "bestaudio/best",
        "quiet": True,
        "no_warnings": True,
    }

    with YoutubeDL(ydl_opts) as ydl:
        info = ydl.extract_info(video_url, download=True)
        downloaded_path = Path(ydl.prepare_filename(info))

    if not downloaded_path.exists():
        raise FileNotFoundError("Unable to locate downloaded audio file.")

    return downloaded_path


def _convert_to_wav(source_path: Path, workdir: Path) -> Path:
    wav_path = workdir / "audio.wav"
    cmd = [
        FFMPEG_BIN,
        "-y",
        "-i",
        str(source_path),
        "-ac",
        "1",
        "-ar",
        "16000",
        str(wav_path),
    ]

    completed = subprocess.run(
        cmd,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=False,
        text=True,
    )

    if completed.returncode != 0 or not wav_path.exists():
        raise RuntimeError(
            f"ffmpeg failed. Code {completed.returncode}. "
            f"Stdout: {completed.stdout}\nStderr: {completed.stderr}"
        )

    return wav_path


def _transcribe_from_url(video_url: str) -> Tuple[str, Dict]:
    workdir = Path(tempfile.mkdtemp(dir=DOWNLOAD_ROOT))
    try:
        downloaded_file = _download_audio(video_url, workdir)
        wav_file = _convert_to_wav(downloaded_file, workdir)
        transcription = transcribe_audio(str(wav_file))
        transcript_text = getattr(transcription, "text", None) or transcription.get("text")
        return transcript_text or "", transcription
    finally:
        shutil.rmtree(workdir, ignore_errors=True)


@app.route("/", methods=["GET"])
def index():
    return render_template("index.html")


@app.route("/transcribe", methods=["POST"])
def transcribe():
    data = request.get_json(silent=True) or {}
    video_url = data.get("video_url")

    if not video_url:
        return jsonify({"success": False, "error": "Missing video URL."}), 400

    try:
        text, raw = _transcribe_from_url(video_url)
        return jsonify({"success": True, "transcript": text, "raw": json.loads(json.dumps(raw, default=str))})
    except Exception as exc:  # pragma: no cover - high-level error reporting
        return (
            jsonify(
                {
                    "success": False,
                    "error": str(exc),
                }
            ),
            500,
        )


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=int(os.getenv("PORT", "5000")))

