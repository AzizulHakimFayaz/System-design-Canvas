import React from 'react';
import {
  Activity,
  Bell,
  Box,
  Boxes,
  CloudLightning,
  Cog,
  Cpu,
  Database,
  ExternalLink,
  FileJson,
  Gauge,
  Globe,
  HardDrive,
  Headset,
  KeyRound,
  Layers,
  Layout,
  LineChart,
  Mail,
  Network,
  Route,
  Scale,
  ScrollText,
  Search,
  Server,
  ShieldCheck,
  ShieldUser,
  Siren,
  Smartphone,
  User,
  Zap,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<{ size?: number; strokeWidth?: number }>> = {
  User,
  Headset,
  Globe,
  Smartphone,
  ShieldUser,
  Network,
  CloudLightning,
  ShieldCheck,
  Gauge,
  Scale,
  Route,
  Layout,
  Server,
  Cog,
  Zap,
  Boxes,
  ExternalLink,
  Database,
  FileJson,
  Cpu,
  HardDrive,
  Search,
  Layers,
  Mail,
  Activity,
  Bell,
  ScrollText,
  LineChart,
  Siren,
  KeyRound,
};

interface IconResolverProps {
  name: string;
  size?: number;
  strokeWidth?: number;
}

export const IconResolver: React.FC<IconResolverProps> = ({
  name,
  size = 16,
  strokeWidth = 2,
}) => {
  const Icon = ICON_MAP[name] ?? Box;
  return <Icon size={size} strokeWidth={strokeWidth} aria-hidden="true" />;
};
