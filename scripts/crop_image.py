from PIL import Image
import os

source_path = r"C:/Users/Each One Teach One/.gemini/antigravity/brain/219519c8-66ea-409a-88e2-a45a00e35bfd/uploaded_image_1765280090551.png"
dest_path = r"c:/Users/Each One Teach One/Desktop/herbal-crown-website/hair_oil.png"

try:
    img = Image.open(source_path)
    width, height = img.size
    print(f"Original size: {width}x{height}")
    
    # Crop bottom 60 pixels to remove logo
    # The logo is usually small in the corner. 
    # If it's a square image or portrait, 60px should be safe.
    new_height = height - 60
    
    img_cropped = img.crop((0, 0, width, new_height))
    print(f"New size: {width}x{new_height}")
    
    img_cropped.save(dest_path)
    print(f"Saved cropped image to {dest_path}")
except Exception as e:
    print(f"Error: {e}")
