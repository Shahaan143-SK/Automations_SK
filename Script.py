import argparse
import json
import os
from typing import Any, Dict, Optional

from groq import Groq


def _init_client() -> Groq:
    """
    Build a Groq client using the GROQ_API_KEY environment variable, falling
    back to the existing hard-coded key for local experimentation.
    """
    api_key = os.getenv(
        "GROQ_API_KEY",
        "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",
    )
    return Groq(api_key=api_key)


def transcribe_audio(
    audio_path: str,
    *,
    prompt: Optional[str] = None,
    language: str = "en",
    temperature: float = 0.0,
) -> Dict[str, Any]:
    """
    Send the provided audio file to Groq's Whisper model and return the
    full transcription payload so callers can decide what to display.
    """
    client = _init_client()

    with open(audio_path, "rb") as file_handle:
        transcription = client.audio.transcriptions.create(
            file=file_handle,
            model="whisper-large-v3-turbo",
            prompt=prompt or "Specify context or spelling",
            response_format="verbose_json",
            timestamp_granularities=["word", "segment"],
            language=language,
            temperature=temperature,
        )

    return transcription


def main() -> None:
    parser = argparse.ArgumentParser(description="Transcribe an audio file")
    parser.add_argument("audio_path", help="Path to the audio file to transcribe")
    parser.add_argument("--prompt", help="Optional prompt for added context")
    args = parser.parse_args()

    result = transcribe_audio(args.audio_path, prompt=args.prompt)
    print(json.dumps(result, indent=2, default=str))


if __name__ == "__main__":
    main()