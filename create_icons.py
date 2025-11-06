#!/usr/bin/env python3
"""
Simple script to create placeholder icons for Chrome extension
"""
from PIL import Image, ImageDraw, ImageFont

def create_icon(size, filename):
    # Create a blue square with white "M" letter
    img = Image.new('RGB', (size, size), color='#4A90E2')
    draw = ImageDraw.Draw(img)

    # Draw a simple "M" for "MCS"
    # Use default font, scaled appropriately
    font_size = int(size * 0.6)
    try:
        # Try to use a better font if available
        font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", font_size)
    except:
        # Fallback to default
        font = ImageFont.load_default()

    # Center the text
    text = "M"
    bbox = draw.textbbox((0, 0), text, font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]
    x = (size - text_width) // 2
    y = (size - text_height) // 2 - bbox[1]

    draw.text((x, y), text, fill='white', font=font)

    img.save(filename)
    print(f"Created {filename}")

if __name__ == "__main__":
    create_icon(16, "icons/icon16.png")
    create_icon(48, "icons/icon48.png")
    create_icon(128, "icons/icon128.png")
    print("All icons created successfully!")
