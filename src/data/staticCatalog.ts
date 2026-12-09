import type { PublicCatalogBundle } from '../types/domain';
import { resolveStoreImageUrl } from '../utils/assets';
import { mockCatalogData } from './mockCatalogData';

export const staticCatalog: PublicCatalogBundle = {
  ...mockCatalogData,
  laptops: mockCatalogData.laptops.map((laptop) => ({
    ...laptop,
    images: laptop.images.map((image) => ({
      ...image,
      url: resolveStoreImageUrl(image.url),
    })),
  })),
  accessories: mockCatalogData.accessories.map((accessory) => ({
    ...accessory,
    images: accessory.images.map((image) => ({
      ...image,
      url: resolveStoreImageUrl(image.url),
    })),
  })),
  banners: mockCatalogData.banners.map((banner) => ({
    ...banner,
    image_url: resolveStoreImageUrl(banner.image_url),
  })),
};
