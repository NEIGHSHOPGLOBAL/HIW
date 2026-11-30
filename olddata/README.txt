Product data export from https://backend.interiorsdesignworld.neighshopglobal.com

Contents:
- products.json / products_with_local_images.json: 20 records
- furniture_products.json / furniture_products_with_local_images.json: 101 records, including product_url and affiliate_url
- products.sql: MySQL schema/data dump for both product tables
- images/: 96 downloaded referenced images
- image-manifest.json: source URL -> local file/status mapping

Original database fields and URLs are preserved. The local_image_path field is added only in the *_with_local_images files.
One Pepperfry image reference returned HTTP 200 with no image body and is recorded as failed in image-manifest.json.
