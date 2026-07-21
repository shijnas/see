"""
Seedance Personal AI Studio — Prompt Enhancement Engine

Rule-based cinematic prompt enhancement that automatically transforms
simple prompts into detailed cinematic descriptions.
"""

import random
from typing import Optional


# ── Cinematic Enhancement Templates ─────────────────────────────────────────

QUALITY_TAGS = [
    "highly detailed",
    "ultra realistic",
    "photorealistic",
    "8K resolution",
    "professional cinematography",
    "blockbuster movie quality",
    "award-winning photography",
]

LIGHTING_TAGS = [
    "cinematic lighting",
    "volumetric lighting",
    "ambient lighting",
    "dramatic shadows",
    "golden hour lighting",
    "soft diffused lighting",
    "rim lighting",
    "natural lighting",
]

CAMERA_TAGS = [
    "shallow depth of field",
    "bokeh effect",
    "shot on ARRI Alexa",
    "anamorphic lens",
    "35mm film",
    "wide angle lens",
]

ATMOSPHERE_TAGS = [
    "atmospheric haze",
    "moody atmosphere",
    "epic composition",
    "vivid colors",
    "rich color grading",
]

# ── Style Preset Definitions ───────────────────────────────────────────────

STYLE_PRESETS = {
    "realistic": {
        "prefix": "A photorealistic",
        "suffix": "ultra realistic, RAW photo, photorealistic, 8K UHD, DSLR quality, natural lighting",
    },
    "cinematic": {
        "prefix": "A cinematic shot of",
        "suffix": "cinematic lighting, anamorphic lens, blockbuster movie quality, color graded, dramatic composition",
    },
    "anime": {
        "prefix": "An anime-style illustration of",
        "suffix": "anime art style, vibrant colors, detailed anime rendering, studio quality animation",
    },
    "comic": {
        "prefix": "A comic book style illustration of",
        "suffix": "comic book art, bold lines, cel shading, vivid colors, dynamic composition",
    },
    "pixar": {
        "prefix": "A Pixar-inspired 3D rendering of",
        "suffix": "3D animation style, Pixar quality rendering, subsurface scattering, warm lighting, expressive characters",
    },
    "ghibli": {
        "prefix": "A Studio Ghibli inspired painting of",
        "suffix": "watercolor style, soft lighting, whimsical atmosphere, detailed backgrounds, hand-painted aesthetic",
    },
    "cyberpunk": {
        "prefix": "A cyberpunk scene showing",
        "suffix": "neon lights, cyberpunk aesthetic, rain-soaked streets, holographic displays, futuristic technology, noir atmosphere",
    },
    "fantasy": {
        "prefix": "A high fantasy scene depicting",
        "suffix": "epic fantasy, magical atmosphere, ethereal lighting, detailed fantasy art, mythical quality",
    },
    "scifi": {
        "prefix": "A science fiction scene of",
        "suffix": "sci-fi aesthetic, futuristic technology, space environment, advanced civilization, hard sci-fi details",
    },
    "noir": {
        "prefix": "A film noir scene of",
        "suffix": "black and white, high contrast, dramatic shadows, 1940s aesthetic, venetian blinds lighting, moody",
    },
    "horror": {
        "prefix": "A horror scene showing",
        "suffix": "dark atmosphere, unsettling composition, eerie lighting, horror aesthetic, tension, dread",
    },
    "photorealistic": {
        "prefix": "A hyper-photorealistic capture of",
        "suffix": "indistinguishable from real photography, DSLR quality, perfect exposure, professional composition",
    },
}

# ── Default Negative Prompts ───────────────────────────────────────────────

DEFAULT_NEGATIVE_PROMPTS = [
    "blurry",
    "low quality",
    "low resolution",
    "bad anatomy",
    "bad proportions",
    "extra fingers",
    "extra limbs",
    "extra arms",
    "deformed",
    "disfigured",
    "mutated",
    "watermark",
    "text",
    "logo",
    "signature",
    "artifacts",
    "noise",
    "grain",
    "ugly",
    "duplicate",
    "morbid",
    "out of frame",
    "poorly drawn",
    "jpeg artifacts",
]

# ── Camera Motion Definitions ──────────────────────────────────────────────

CAMERA_MOTIONS = {
    "static": "stationary camera, locked shot",
    "zoom_in": "slow zoom in, push in camera movement",
    "zoom_out": "slow zoom out, pull back camera movement",
    "orbit": "orbiting camera movement, rotating around subject",
    "pan_left": "smooth panning left, horizontal camera movement",
    "pan_right": "smooth panning right, horizontal camera movement",
    "tilt_up": "tilting up camera movement, vertical pan upward",
    "tilt_down": "tilting down camera movement, vertical pan downward",
    "tracking": "tracking shot following subject, dolly movement",
    "crane": "crane shot, sweeping vertical movement",
    "drone": "aerial drone shot, bird's eye view movement",
    "fpv": "first person view, immersive POV camera",
    "handheld": "handheld camera, natural shake, documentary style",
    "shoulder": "over the shoulder shot, intimate framing",
    "slow_motion": "slow motion capture, high frame rate",
    "fast_motion": "fast motion, time lapse effect",
}


class PromptEnhancer:
    """Enhances simple prompts into cinematic descriptions."""

    def enhance(
        self,
        prompt: str,
        style_preset: str = "cinematic",
        camera_motion: str = "static",
        include_quality: bool = True,
        include_lighting: bool = True,
        include_camera: bool = True,
    ) -> str:
        """
        Transform a simple prompt into a detailed cinematic description.

        Args:
            prompt: The user's original prompt text
            style_preset: Style preset key from STYLE_PRESETS
            camera_motion: Camera motion key from CAMERA_MOTIONS
            include_quality: Whether to add quality enhancement tags
            include_lighting: Whether to add lighting tags
            include_camera: Whether to add camera/lens tags

        Returns:
            Enhanced cinematic prompt string
        """
        parts: list[str] = []

        # Get style preset
        style = STYLE_PRESETS.get(style_preset, STYLE_PRESETS["cinematic"])

        # Build the enhanced prompt
        # Add style prefix if the prompt doesn't already start with a descriptor
        if not any(prompt.lower().startswith(w) for w in ["a ", "an ", "the "]):
            parts.append(f"{style['prefix']} {prompt}")
        else:
            parts.append(prompt)

        # Add camera motion description
        if camera_motion != "static" and camera_motion in CAMERA_MOTIONS:
            parts.append(CAMERA_MOTIONS[camera_motion])

        # Add style suffix
        parts.append(style["suffix"])

        # Add quality tags
        if include_quality:
            tags = random.sample(QUALITY_TAGS, min(3, len(QUALITY_TAGS)))
            parts.extend(tags)

        # Add lighting
        if include_lighting:
            tags = random.sample(LIGHTING_TAGS, min(2, len(LIGHTING_TAGS)))
            parts.extend(tags)

        # Add camera/lens tags
        if include_camera:
            tags = random.sample(CAMERA_TAGS, min(2, len(CAMERA_TAGS)))
            parts.extend(tags)

        return ", ".join(parts)

    def get_negative_prompt(self, user_negative: str = "") -> str:
        """
        Build a comprehensive negative prompt combining user input
        with default negative tags.

        Args:
            user_negative: User's custom negative prompt additions

        Returns:
            Complete negative prompt string
        """
        negatives = list(DEFAULT_NEGATIVE_PROMPTS)

        if user_negative.strip():
            user_tags = [t.strip() for t in user_negative.split(",") if t.strip()]
            # Prepend user tags (higher priority)
            for tag in reversed(user_tags):
                if tag.lower() not in [n.lower() for n in negatives]:
                    negatives.insert(0, tag)

        return ", ".join(negatives)

    def get_style_presets(self) -> list[dict[str, str]]:
        """Return all available style presets."""
        return [
            {"id": key, "name": key.replace("_", " ").title()}
            for key in STYLE_PRESETS
        ]

    def get_camera_motions(self) -> list[dict[str, str]]:
        """Return all available camera motions."""
        return [
            {"id": key, "name": key.replace("_", " ").title(), "description": desc}
            for key, desc in CAMERA_MOTIONS.items()
        ]


# Global prompt enhancer singleton
prompt_enhancer = PromptEnhancer()
