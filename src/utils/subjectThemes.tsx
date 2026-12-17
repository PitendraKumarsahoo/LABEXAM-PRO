import React from 'react';
import {
  Activity,
  Bug,
  Calculator,
  Droplets,
  FlaskConical,
  HeartPulse,
  Layers,
  Microscope,
  ShieldCheck,
  Syringe,
  TestTubes,
  Wrench,
} from 'lucide-react';

export interface SubjectTheme {
  id: string;
  accentHex: string;
  tintHex: string;
  borderHex: string;
  iconBg: string;
  iconText: string;
  headerBg: string;
  barFill: string;
  buttonHover: string;
  subtleText: string;
  ringAccent: string;
  layoutVariant: 'top-band' | 'tinted-panel' | 'header-wash';
}

export const SUBJECT_THEMES: Record<string, SubjectTheme> = {
  hematology: {
    id: 'hematology',
    accentHex: '#9F2B48',
    tintHex: '#FCEFF2',
    borderHex: '#EFC9D3',
    iconBg: 'bg-[#9F2B48]',
    iconText: 'text-[#9F2B48]',
    headerBg: 'bg-[#FCEFF2]',
    barFill: 'bg-[#9F2B48]',
    buttonHover: 'hover:bg-[#85213B]',
    subtleText: 'text-[#84223B]',
    ringAccent: 'hover:border-[#9F2B48]/70',
    layoutVariant: 'top-band',
  },
  clinical_pathology: {
    id: 'clinical_pathology',
    accentHex: '#087F8C',
    tintHex: '#EAF1FA',
    borderHex: '#C5DDE9',
    iconBg: 'bg-[#087F8C]',
    iconText: 'text-[#087F8C]',
    headerBg: 'bg-[#E6F4F6]',
    barFill: 'bg-[#087F8C]',
    buttonHover: 'hover:bg-[#066570]',
    subtleText: 'text-[#076670]',
    ringAccent: 'hover:border-[#087F8C]/70',
    layoutVariant: 'tinted-panel',
  },
  microbiology: {
    id: 'microbiology',
    accentHex: '#16845D',
    tintHex: '#E6F4ED',
    borderHex: '#BEE2D0',
    iconBg: 'bg-[#16845D]',
    iconText: 'text-[#16845D]',
    headerBg: 'bg-[#E6F4ED]',
    barFill: 'bg-[#16845D]',
    buttonHover: 'hover:bg-[#116A4A]',
    subtleText: 'text-[#126B4B]',
    ringAccent: 'hover:border-[#16845D]/70',
    layoutVariant: 'header-wash',
  },
  biochemistry: {
    id: 'biochemistry',
    accentHex: '#4169D8',
    tintHex: '#EAF1FA',
    borderHex: '#C4D6F5',
    iconBg: 'bg-[#4169D8]',
    iconText: 'text-[#4169D8]',
    headerBg: 'bg-[#EAF1FA]',
    barFill: 'bg-[#4169D8]',
    buttonHover: 'hover:bg-[#3254B8]',
    subtleText: 'text-[#2D4FB3]',
    ringAccent: 'hover:border-[#4169D8]/70',
    layoutVariant: 'top-band',
  },
  immunology: {
    id: 'immunology',
    accentHex: '#6D48C7',
    tintHex: '#EEEAF9',
    borderHex: '#D5C9F2',
    iconBg: 'bg-[#6D48C7]',
    iconText: 'text-[#6D48C7]',
    headerBg: 'bg-[#EEEAF9]',
    barFill: 'bg-[#6D48C7]',
    buttonHover: 'hover:bg-[#5837A8]',
    subtleText: 'text-[#5A39AA]',
    ringAccent: 'hover:border-[#6D48C7]/70',
    layoutVariant: 'tinted-panel',
  },
  blood_banking: {
    id: 'blood_banking',
    accentHex: '#B83232',
    tintHex: '#FDF0F0',
    borderHex: '#F0C7C7',
    iconBg: 'bg-[#B83232]',
    iconText: 'text-[#B83232]',
    headerBg: 'bg-[#FDF0F0]',
    barFill: 'bg-[#B83232]',
    buttonHover: 'hover:bg-[#992727]',
    subtleText: 'text-[#962626]',
    ringAccent: 'hover:border-[#B83232]/70',
    layoutVariant: 'header-wash',
  },
  parasitology: {
    id: 'parasitology',
    accentHex: '#C48212',
    tintHex: '#F5F1E9',
    borderHex: '#E9D6AE',
    iconBg: 'bg-[#C48212]',
    iconText: 'text-[#B3740D]',
    headerBg: 'bg-[#FAF2E1]',
    barFill: 'bg-[#E5A83B]',
    buttonHover: 'hover:bg-[#A66C0C]',
    subtleText: 'text-[#99630A]',
    ringAccent: 'hover:border-[#E5A83B]/80',
    layoutVariant: 'top-band',
  },
  histopathology: {
    id: 'histopathology',
    accentHex: '#4348B8',
    tintHex: '#EEEAF9',
    borderHex: '#CDD0F2',
    iconBg: 'bg-[#4348B8]',
    iconText: 'text-[#4348B8]',
    headerBg: 'bg-[#ECEEFB]',
    barFill: 'bg-[#4348B8]',
    buttonHover: 'hover:bg-[#353999]',
    subtleText: 'text-[#363A9A]',
    ringAccent: 'hover:border-[#4348B8]/70',
    layoutVariant: 'tinted-panel',
  },
  anatomy_physiology: {
    id: 'anatomy_physiology',
    accentHex: '#D15B41',
    tintHex: '#FDF1ED',
    borderHex: '#F3CBBF',
    iconBg: 'bg-[#E77960]',
    iconText: 'text-[#C85339]',
    headerBg: 'bg-[#FDF1ED]',
    barFill: 'bg-[#E77960]',
    buttonHover: 'hover:bg-[#D15B41]',
    subtleText: 'text-[#B84930]',
    ringAccent: 'hover:border-[#E77960]/80',
    layoutVariant: 'header-wash',
  },
  lab_instruments: {
    id: 'lab_instruments',
    accentHex: '#0F6E82',
    tintHex: '#E6F4F7',
    borderHex: '#BDDDE4',
    iconBg: 'bg-[#0F6E82]',
    iconText: 'text-[#0F6E82]',
    headerBg: 'bg-[#E6F4F7]',
    barFill: 'bg-[#0F6E82]',
    buttonHover: 'hover:bg-[#0B5768]',
    subtleText: 'text-[#0C5A6B]',
    ringAccent: 'hover:border-[#0F6E82]/70',
    layoutVariant: 'top-band',
  },
  practical_skills: {
    id: 'practical_skills',
    accentHex: '#1D7A52',
    tintHex: '#E6F4ED',
    borderHex: '#BCDFCA',
    iconBg: 'bg-[#1D7A52]',
    iconText: 'text-[#1D7A52]',
    headerBg: 'bg-[#E6F4ED]',
    barFill: 'bg-[#16845D]',
    buttonHover: 'hover:bg-[#156140]',
    subtleText: 'text-[#156241]',
    ringAccent: 'hover:border-[#16845D]/70',
    layoutVariant: 'tinted-panel',
  },
  general_competitive: {
    id: 'general_competitive',
    accentHex: '#142B49',
    tintHex: '#F5F1E9',
    borderHex: '#E3D5B7',
    iconBg: 'bg-[#142B49]',
    iconText: 'text-[#142B49]',
    headerBg: 'bg-[#F5F1E9]',
    barFill: 'bg-[#E5A83B]',
    buttonHover: 'hover:bg-[#0B1930]',
    subtleText: 'text-[#8C6418]',
    ringAccent: 'hover:border-[#142B49]/70',
    layoutVariant: 'header-wash',
  },
};

export function getSubjectTheme(subjectId: string): SubjectTheme {
  return SUBJECT_THEMES[subjectId] || SUBJECT_THEMES.clinical_pathology;
}

export function getSubjectIcon(subjectId: string, className = 'w-5 h-5'): React.ReactNode {
  switch (subjectId) {
    case 'hematology':
      return <Droplets className={className} />;
    case 'clinical_pathology':
      return <TestTubes className={className} />;
    case 'microbiology':
      return <Bug className={className} />;
    case 'biochemistry':
      return <FlaskConical className={className} />;
    case 'immunology':
      return <ShieldCheck className={className} />;
    case 'blood_banking':
      return <HeartPulse className={className} />;
    case 'parasitology':
      return <Microscope className={className} />;
    case 'histopathology':
      return <Layers className={className} />;
    case 'anatomy_physiology':
      return <Activity className={className} />;
    case 'lab_instruments':
      return <Wrench className={className} />;
    case 'practical_skills':
      return <Syringe className={className} />;
    case 'general_competitive':
      return <Calculator className={className} />;
    default:
      return <Microscope className={className} />;
  }
}
