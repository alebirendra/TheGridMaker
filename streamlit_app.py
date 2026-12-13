import base64
import mimetypes
import re
import shutil
import subprocess
from pathlib import Path

import streamlit as st
import streamlit.components.v1 as components

ROOT_DIR = Path(__file__).resolve().parent
STREAMLIT_DIST_DIR = ROOT_DIR / "streamlit_dist"
DEFAULT_DIST_DIR = ROOT_DIR / "dist"


def _ensure_build() -> Path:
    """Return directory containing built index.html, building via npm if absent."""
    if (STREAMLIT_DIST_DIR / "index.html").is_file():
        return STREAMLIT_DIST_DIR
    if (DEFAULT_DIST_DIR / "index.html").is_file():
        return DEFAULT_DIST_DIR

    npm_bin = shutil.which("npm")
    if not npm_bin:
        raise RuntimeError(
            "Pre-built bundle not found in 'streamlit_dist/' or 'dist/', and 'npm' is not available on PATH."
        )

    if not (ROOT_DIR / "node_modules").exists():
        subprocess.run(
            [npm_bin, "install", "--no-audit", "--no-fund"],
            cwd=ROOT_DIR,
            check=True,
        )

    subprocess.run(
        [npm_bin, "run", "build:streamlit"],
        cwd=ROOT_DIR,
        check=True,
    )
    return STREAMLIT_DIST_DIR


def _inline_assets(build_dir: Path) -> str:
    """Inline CSS, JS, and static asset files so the app runs cleanly inside Streamlit."""
    html = (build_dir / "index.html").read_text(encoding="utf-8")

    # Inline stylesheet links (<link rel="stylesheet" ... href="...">)
    def replace_css(match: re.Match[str]) -> str:
        href = match.group(1).lstrip("./")
        css_path = build_dir / href
        if css_path.is_file():
            css_text = css_path.read_text(encoding="utf-8")
            return f"<style>\n{css_text}\n</style>"
        return match.group(0)

    html = re.sub(
        r'<link[^>]+rel=["\']stylesheet["\'][^>]+href=["\']([^"\']+)["\'][^>]*>',
        replace_css,
        html,
    )

    # Prepare data-URI map for any remaining non-JS/CSS files in build_dir/assets
    asset_data_uris: dict[str, str] = {}
    assets_dir = build_dir / "assets"
    if assets_dir.is_dir():
        for asset in assets_dir.rglob("*"):
            if asset.is_file() and asset.suffix.lower() not in {".js", ".css", ".map"}:
                rel = asset.relative_to(build_dir).as_posix()
                mime, _ = mimetypes.guess_type(asset.name)
                mime = mime or "application/octet-stream"
                encoded = base64.b64encode(asset.read_bytes()).decode("ascii")
                data_uri = f"data:{mime};base64,{encoded}"
                asset_data_uris[rel] = data_uri
                asset_data_uris[f"./{rel}"] = data_uri
                asset_data_uris[f"/{rel}"] = data_uri

    # Inline module scripts (<script type="module" ... src="..."></script>)
    def replace_js(match: re.Match[str]) -> str:
        src = match.group(1).lstrip("./")
        js_path = build_dir / src
        if js_path.is_file():
            js_text = js_path.read_text(encoding="utf-8")
            for asset_ref, data_uri in asset_data_uris.items():
                js_text = js_text.replace(asset_ref, data_uri)
            # Prevent premature </script> closing inside HTML parser
            js_text = re.sub(r"</script", r"<\\/script", js_text, flags=re.IGNORECASE)
            return f'<script type="module">\n{js_text}\n</script>'
        return match.group(0)

    html = re.sub(
        r'<script[^>]+type=["\']module["\'][^>]+src=["\']([^"\']+)["\'][^>]*>\s*</script>',
        replace_js,
        html,
    )

    return html


def main() -> None:
    st.set_page_config(
        page_title="TheGridMaker – Privacy-First Grid Overlay & Image-Splitting Tool",
        page_icon="📐",
        layout="wide",
        initial_sidebar_state="collapsed",
    )

    st.markdown(
        """
        <style>
          #MainMenu, header, footer { visibility: hidden; height: 0; }
          .block-container {
            padding-top: 0.25rem !important;
            padding-bottom: 0 !important;
            padding-left: 0.5rem !important;
            padding-right: 0.5rem !important;
            max-width: 100% !important;
          }
          iframe {
            border: none !important;
            width: 100% !important;
          }
        </style>
        """,
        unsafe_allow_html=True,
    )

    try:
        build_dir = _ensure_build()
        bundled_html = _inline_assets(build_dir)
    except Exception as exc:
        st.error(f"Unable to load TheGridMaker web bundle: {exc}")
        st.info("Run `npm install && npm run build:streamlit` locally, then restart Streamlit.")
        return

    components.html(bundled_html, height=920, scrolling=True)


if __name__ == "__main__":
    main()
