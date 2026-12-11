from bing_image_downloader import downloader

fruits = ["apple fruit", "banana fruit", "mango fruit", "orange fruit"]

for fruit in fruits:
    downloader.download(
        fruit,
        limit=50,
        output_dir="teachable_machine_dataset",
        adult_filter_off=True,
        force_replace=False,
        timeout=60
    )