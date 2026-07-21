"""
Seedance Personal AI Studio — FFmpeg Video Processing Wrapper

Handles video encoding, upscaling, frame interpolation,
clip merging, trimming, and format conversion.
"""

import subprocess
import shutil
from pathlib import Path
from typing import Optional
from app.config import config


class FFmpegProcessor:
    """Wrapper around FFmpeg for video processing operations."""

    def __init__(self):
        self.ffmpeg = config.ffmpeg_path
        self.ffprobe = config.ffprobe_path

    def is_available(self) -> bool:
        """Check if FFmpeg is installed and accessible."""
        try:
            result = subprocess.run(
                [self.ffmpeg, "-version"],
                capture_output=True, text=True, timeout=5
            )
            return result.returncode == 0
        except (FileNotFoundError, subprocess.TimeoutExpired):
            return False

    def get_version(self) -> Optional[str]:
        """Get FFmpeg version string."""
        try:
            result = subprocess.run(
                [self.ffmpeg, "-version"],
                capture_output=True, text=True, timeout=5
            )
            if result.returncode == 0:
                return result.stdout.split("\n")[0]
        except Exception:
            pass
        return None

    def get_video_info(self, input_path: str) -> Optional[dict]:
        """Get video metadata using ffprobe."""
        try:
            result = subprocess.run(
                [
                    self.ffprobe, "-v", "quiet",
                    "-print_format", "json",
                    "-show_format", "-show_streams",
                    input_path,
                ],
                capture_output=True, text=True, timeout=30
            )
            if result.returncode == 0:
                import json
                return json.loads(result.stdout)
        except Exception:
            pass
        return None

    def encode_to_mp4(
        self,
        input_path: str,
        output_path: str,
        fps: int = 16,
        crf: int = 18,
        preset: str = "medium",
    ) -> bool:
        """Encode frames or video to H.264 MP4."""
        cmd = [
            self.ffmpeg, "-y",
            "-i", input_path,
            "-c:v", "libx264",
            "-pix_fmt", "yuv420p",
            "-crf", str(crf),
            "-preset", preset,
            "-movflags", "+faststart",
            "-r", str(fps),
            output_path,
        ]
        return self._run(cmd)

    def frames_to_video(
        self,
        frame_pattern: str,
        output_path: str,
        fps: int = 16,
        crf: int = 18,
    ) -> bool:
        """Convert image frames to video. frame_pattern: e.g., 'frames/%04d.png'"""
        cmd = [
            self.ffmpeg, "-y",
            "-framerate", str(fps),
            "-i", frame_pattern,
            "-c:v", "libx264",
            "-pix_fmt", "yuv420p",
            "-crf", str(crf),
            "-movflags", "+faststart",
            output_path,
        ]
        return self._run(cmd)

    def upscale(
        self,
        input_path: str,
        output_path: str,
        target_width: int = 1920,
        target_height: int = 1080,
        crf: int = 17,
    ) -> bool:
        """Upscale video using Lanczos interpolation."""
        cmd = [
            self.ffmpeg, "-y",
            "-i", input_path,
            "-vf", f"scale={target_width}:{target_height}:flags=lanczos",
            "-c:v", "libx264",
            "-pix_fmt", "yuv420p",
            "-crf", str(crf),
            "-movflags", "+faststart",
            output_path,
        ]
        return self._run(cmd)

    def interpolate_fps(
        self,
        input_path: str,
        output_path: str,
        target_fps: int = 60,
    ) -> bool:
        """Frame interpolation using FFmpeg minterpolate filter."""
        vf = (
            f"minterpolate=fps={target_fps}"
            f":mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1"
        )
        cmd = [
            self.ffmpeg, "-y",
            "-i", input_path,
            "-vf", vf,
            "-c:v", "libx264",
            "-pix_fmt", "yuv420p",
            "-crf", str(18),
            output_path,
        ]
        return self._run(cmd)

    def merge_clips(
        self,
        clip_paths: list[str],
        output_path: str,
    ) -> bool:
        """Merge multiple video clips into one."""
        # Create a temporary file list
        list_path = Path(config.temp_dir) / "merge_list.txt"
        list_path.parent.mkdir(parents=True, exist_ok=True)
        with open(str(list_path), "w") as f:
            for clip in clip_paths:
                f.write(f"file '{clip}'\n")

        cmd = [
            self.ffmpeg, "-y",
            "-f", "concat",
            "-safe", "0",
            "-i", str(list_path),
            "-c", "copy",
            output_path,
        ]
        result = self._run(cmd)
        list_path.unlink(missing_ok=True)
        return result

    def trim_clip(
        self,
        input_path: str,
        output_path: str,
        start_time: float,
        end_time: float,
    ) -> bool:
        """Trim a video clip to the specified time range."""
        duration = end_time - start_time
        cmd = [
            self.ffmpeg, "-y",
            "-ss", str(start_time),
            "-i", input_path,
            "-t", str(duration),
            "-c", "copy",
            output_path,
        ]
        return self._run(cmd)

    def extract_frames(
        self,
        input_path: str,
        output_dir: str,
        fps: Optional[int] = None,
    ) -> bool:
        """Extract frames from video as PNG images."""
        Path(output_dir).mkdir(parents=True, exist_ok=True)
        pattern = str(Path(output_dir) / "frame_%04d.png")
        cmd = [self.ffmpeg, "-y", "-i", input_path]
        if fps:
            cmd.extend(["-vf", f"fps={fps}"])
        cmd.append(pattern)
        return self._run(cmd)

    def extract_thumbnail(
        self,
        input_path: str,
        output_path: str,
        timestamp: float = 0.0,
    ) -> bool:
        """Extract a single frame as thumbnail."""
        cmd = [
            self.ffmpeg, "-y",
            "-ss", str(timestamp),
            "-i", input_path,
            "-frames:v", "1",
            "-q:v", "2",
            output_path,
        ]
        return self._run(cmd)

    def convert_format(
        self,
        input_path: str,
        output_path: str,
        format: str = "mp4",
    ) -> bool:
        """Convert video to a different format."""
        codec_map = {
            "mp4": ["-c:v", "libx264", "-pix_fmt", "yuv420p"],
            "mov": ["-c:v", "libx264", "-pix_fmt", "yuv420p"],
            "webm": ["-c:v", "libvpx-vp9", "-crf", "30", "-b:v", "0"],
            "gif": ["-vf", "fps=10,scale=480:-1:flags=lanczos"],
        }
        cmd = [self.ffmpeg, "-y", "-i", input_path]
        cmd.extend(codec_map.get(format, []))
        cmd.append(output_path)
        return self._run(cmd)

    def _run(self, cmd: list[str], timeout: int = 600) -> bool:
        """Execute an FFmpeg command."""
        try:
            print(f"[FFmpeg] Running: {' '.join(cmd[:6])}...")
            result = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                timeout=timeout,
            )
            if result.returncode != 0:
                print(f"[FFmpeg] Error: {result.stderr[:500]}")
                return False
            return True
        except subprocess.TimeoutExpired:
            print("[FFmpeg] Command timed out")
            return False
        except FileNotFoundError:
            print("[FFmpeg] FFmpeg not found. Please install FFmpeg.")
            return False


# Global FFmpeg processor singleton
ffmpeg_processor = FFmpegProcessor()
