import os
import sys

try:
    from PIL import Image # type: ignore
except ImportError:
    print("PIL (Pillow) is not installed. Trying to install it automatically...")
    import subprocess
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "Pillow"])
        from PIL import Image # type: ignore
    except Exception as e:
        print(f"Could not install Pillow: {e}")
        sys.exit(1)

def optimize_image(input_path, output_path, max_width=1920, quality=75):
    try:
        if not os.path.exists(input_path):
            print(f"File not found: {input_path}")
            return
        
        img = Image.open(input_path)
        
        # Convert mode to RGB if not already transparent/supported
        if img.mode in ('RGBA', 'LA') and output_path.endswith('.webp'):
            pass
        elif img.mode != 'RGB':
            img = img.convert('RGB')
            
        # Resize if width exceeds max_width
        width, height = img.size
        if width > max_width:
            ratio = max_width / float(width)
            new_height = int(float(height) * float(ratio))
            img = img.resize((max_width, new_height), Image.Resampling.LANCZOS)
            print(f"Resized {input_path} from {width}x{height} to {max_width}x{new_height}")
            
        # Save as WebP
        img.save(output_path, 'WEBP', quality=quality)
        orig_size = os.path.getsize(input_path)
        new_size = os.path.getsize(output_path)
        print(f"Optimized {input_path} ({orig_size/1024/1024:.2f}MB) -> {output_path} ({new_size/1024/1024:.2f}MB) - Reduced by {(1 - new_size/orig_size)*100:.1f}%")
    except Exception as e:
        print(f"Error optimizing {input_path}: {e}")

# Target wallpapers list (source path, destination path, max width)
wallpapers = [
    ("public/wallpapers/mythical-dragon-beast-anime-style.jpg", "public/wallpapers/mythical-dragon-beast-anime-style.webp", 1920),
    ("public/wallpapers/anime-style-character-with-fire.jpg", "public/wallpapers/anime-style-character-with-fire.webp", 1920),
    ("public/wallpapers/anime-waterfall-scene.jpg", "public/wallpapers/anime-waterfall-scene.webp", 1920),
    ("public/wallpapers/for mobile/spiderman-iron.png", "public/wallpapers/for mobile/spiderman-iron.webp", 1080),
    ("public/wallpapers/for mobile/milky-way.jpg", "public/wallpapers/for mobile/milky-way.webp", 1080),
    ("public/wallpapers/for mobile/neon.jpg", "public/wallpapers/for mobile/neon.webp", 1080),
]

# Ensure output directories exist
os.makedirs("public/wallpapers/for mobile", exist_ok=True)

for src, dest, max_w in wallpapers:
    optimize_image(src, dest, max_width=max_w, quality=75)

print("Wallpaper optimization complete!")
