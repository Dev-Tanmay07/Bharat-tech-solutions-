import SettingsForm from '@/components/SettingsForm';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const settings = await getSettings();

  return (
    <div className="container">
      <SettingsForm initialSettings={settings} />
    </div>
  );
}
