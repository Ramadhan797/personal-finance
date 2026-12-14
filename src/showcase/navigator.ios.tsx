import { NativeTabs } from 'expo-router/native-tabs';
import { tabs } from './tabs';

export function ShowcaseNavigator() {
  return (
    <NativeTabs>
      {tabs.map((tab) => (
        <NativeTabs.Trigger key={tab.route} name={tab.route}>
          <NativeTabs.Trigger.Icon sf={{ default: tab.sf, selected: tab.selectedSF }} />
          <NativeTabs.Trigger.Label>{tab.title}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
