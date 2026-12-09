import accessories from '../assets/images/accessories_studio_set_1794677097601.jpg';
import hero from '../assets/images/hero_flagship_showcase_1794678809883.jpg';
import laptop from '../assets/images/laptop_business_pro_1794677096297.jpg';
import ultrabook from '../assets/images/laptop_ultrabook_silver_1794677097010.jpg';
import workstation from '../assets/images/laptop_workstation_dark_1794677096388.jpg';
import rental from '../assets/images/rental_workspace_hero_1794677097574.jpg';
import repair from '../assets/images/repair_precision_lab_1794677098474.jpg';

export const storeImages = {
  accessories,
  hero,
  laptop,
  ultrabook,
  workstation,
  rental,
  repair,
};

const sourceImageUrls: Record<string, string> = {
  '/src/assets/images/accessories_studio_set_1794677097601.jpg': accessories,
  '/src/assets/images/hero_flagship_showcase_1794678809883.jpg': hero,
  '/src/assets/images/laptop_business_pro_1794677096297.jpg': laptop,
  '/src/assets/images/laptop_ultrabook_silver_1794677097010.jpg': ultrabook,
  '/src/assets/images/laptop_workstation_dark_1794677096388.jpg': workstation,
  '/src/assets/images/rental_workspace_hero_1794677097574.jpg': rental,
  '/src/assets/images/repair_precision_lab_1794677098474.jpg': repair,
};

export function resolveStoreImageUrl(url: string): string {
  return sourceImageUrls[url] || url;
}
