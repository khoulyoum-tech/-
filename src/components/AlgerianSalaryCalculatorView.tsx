import React, { useMemo, useState } from 'react';
import { Building2, Calculator, Copy, Printer, RefreshCw, ShieldCheck, UserCheck } from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';

interface AlgerianSalaryCalculatorViewProps {
  language: Language;
}

interface CivilSectorConfig {
  id: string;
  labelAr: string;
  familyGroup: 'education' | 'admin' | 'services' | 'security' | 'economic';
  defaultCategory: string;
  sectorAllowancePct: number;
  sectorAllowanceLabel: string;
  extraFixedBonusDzd: number;
  extraBonusLabel: string;
  merdoudiyaMaxPct: number;
}

const CIVIL_SECTORS: CivilSectorConfig[] = [
  {
    id: 'education_teaching',
    labelAr: 'التربية الوطنية — هيئة التدريس (أساتذة ومعلمون)',
    familyGroup: 'education',
    defaultCategory: '12',
    sectorAllowancePct: 45,
    sectorAllowanceLabel: 'منحة التأطير البيداغوجي والتجربة البيداغوجية',
    extraFixedBonusDzd: 4500,
    extraBonusLabel: 'تعويض التوثيق التربوي والسكن',
    merdoudiyaMaxPct: 40,
  },
  {
    id: 'education_admin',
    labelAr: 'التربية الوطنية — موظفو الإدارة والتأطير والمصالح الاقتصادية',
    familyGroup: 'admin',
    defaultCategory: '13',
    sectorAllowancePct: 40,
    sectorAllowanceLabel: 'علاوة التسيير والتأطير الإداري والمالي',
    extraFixedBonusDzd: 4000,
    extraBonusLabel: 'منحة الدعم الإداري والتوثيق والمسؤولية',
    merdoudiyaMaxPct: 40,
  },
  {
    id: 'common',
    labelAr: 'الأسلاك المشتركة والإدارات العمومية (متصرف / ملحق / تقني / كاتب)',
    familyGroup: 'admin',
    defaultCategory: '10',
    sectorAllowancePct: 40,
    sectorAllowanceLabel: 'منحة الخدمات الإدارية والتقنية (25–40%)',
    extraFixedBonusDzd: 2500,
    extraBonusLabel: 'المنحة الجزافية للخدمات (IFSP)',
    merdoudiyaMaxPct: 30,
  },
  {
    id: 'health',
    labelAr: 'الصحة العمومية (أطباء / شبه طبي / ممرضون)',
    familyGroup: 'services',
    defaultCategory: '13',
    sectorAllowancePct: 50,
    sectorAllowanceLabel: 'منحة الخطر والعدوى والمناوبة الصحية',
    extraFixedBonusDzd: 4000,
    extraBonusLabel: 'تعويض التوثيق والتأهيل الصحي',
    merdoudiyaMaxPct: 40,
  },
  {
    id: 'higher_ed',
    labelAr: 'التعليم العالي والبحث العلمي',
    familyGroup: 'education',
    defaultCategory: '15',
    sectorAllowancePct: 55,
    sectorAllowanceLabel: 'علاوة البحث العلمي والتأطير البيداغوجي',
    extraFixedBonusDzd: 6000,
    extraBonusLabel: 'التوثيق الأكاديمي والتأطير الجامعي',
    merdoudiyaMaxPct: 40,
  },
  {
    id: 'municipalities',
    labelAr: 'الجماعات المحلية والبلديات والدوائر',
    familyGroup: 'admin',
    defaultCategory: '09',
    sectorAllowancePct: 40,
    sectorAllowanceLabel: 'علاوة التسيير الإداري والحالة المدنية',
    extraFixedBonusDzd: 2500,
    extraBonusLabel: 'المنحة الجزافية والخدمة الميدانية',
    merdoudiyaMaxPct: 30,
  },
  {
    id: 'civil_protection',
    labelAr: 'الحماية المدنية / الأمن الوطني / الجمارك',
    familyGroup: 'security',
    defaultCategory: '11',
    sectorAllowancePct: 55,
    sectorAllowanceLabel: 'منحة الخطر الميداني والتدخل الخاص',
    extraFixedBonusDzd: 5000,
    extraBonusLabel: 'علاوة التأهيل والمسؤولية النظامية',
    merdoudiyaMaxPct: 35,
  },
  {
    id: 'post_telecom',
    labelAr: 'البريد والمواصلات السلكية واللاسلكية',
    familyGroup: 'economic',
    defaultCategory: '10',
    sectorAllowancePct: 42,
    sectorAllowanceLabel: 'منحة الشبكات والخدمة العمومية للبريد',
    extraFixedBonusDzd: 3500,
    extraBonusLabel: 'منحة المواصلات والتقنية',
    merdoudiyaMaxPct: 35,
  },
  {
    id: 'agriculture_forests',
    labelAr: 'الفلاحة والتنمية الريفية والغابات',
    familyGroup: 'services',
    defaultCategory: '11',
    sectorAllowancePct: 40,
    sectorAllowanceLabel: 'تعويض الخطر الريفي والحماية البيئية',
    extraFixedBonusDzd: 3000,
    extraBonusLabel: 'علاوة الميدان والتقنية الفلاحية',
    merdoudiyaMaxPct: 30,
  },
  {
    id: 'religious_affairs',
    labelAr: 'الشؤون الدينية والأوقاف (أئمة / مرشدات / قيمون)',
    familyGroup: 'services',
    defaultCategory: '11',
    sectorAllowancePct: 42,
    sectorAllowanceLabel: 'منحة التأطير الديني والتوجيه والإمامة',
    extraFixedBonusDzd: 3200,
    extraBonusLabel: 'تعويض التوثيق الشرعي والسكن',
    merdoudiyaMaxPct: 35,
  },
  {
    id: 'culture',
    labelAr: 'الثقافة والفنون والمكتبات العمومية',
    familyGroup: 'services',
    defaultCategory: '10',
    sectorAllowancePct: 35,
    sectorAllowanceLabel: 'علاوة التنشيط الثقافي وحفظ التراث',
    extraFixedBonusDzd: 2500,
    extraBonusLabel: 'منحة التوثيق والخدمات الثقافية',
    merdoudiyaMaxPct: 30,
  },
  {
    id: 'youth_sports',
    labelAr: 'الشباب والرياضة',
    familyGroup: 'services',
    defaultCategory: '11',
    sectorAllowancePct: 40,
    sectorAllowanceLabel: 'علاوة التأطير الرياضي والشبابي',
    extraFixedBonusDzd: 2800,
    extraBonusLabel: 'منحة الميادين والمنشآت الرياضية',
    merdoudiyaMaxPct: 30,
  },
  {
    id: 'vocational_training',
    labelAr: 'التكوين والتعليم المهنيين',
    familyGroup: 'education',
    defaultCategory: '12',
    sectorAllowancePct: 45,
    sectorAllowanceLabel: 'منحة التأطير والتكوين المهني والتطبيقي',
    extraFixedBonusDzd: 4000,
    extraBonusLabel: 'تعويض التوثيق والتجهيز البيداغوجي',
    merdoudiyaMaxPct: 40,
  },
  {
    id: 'justice',
    labelAr: 'العدل (قضاة / أمناء الضبط / أعوان القضاء)',
    familyGroup: 'security',
    defaultCategory: '12',
    sectorAllowancePct: 50,
    sectorAllowanceLabel: 'منحة القضاء وتسيير المصالح القضائية',
    extraFixedBonusDzd: 4500,
    extraBonusLabel: 'علاوة التوثيق والسرية المهنية',
    merdoudiyaMaxPct: 35,
  },
  {
    id: 'public_works_water',
    labelAr: 'الأشغال العمومية والري والموارد المائية',
    familyGroup: 'economic',
    defaultCategory: '11',
    sectorAllowancePct: 40,
    sectorAllowanceLabel: 'تعويض الورشات والمشاريع التقنية',
    extraFixedBonusDzd: 3000,
    extraBonusLabel: 'منحة الخطر الهندسي والميداني',
    merdoudiyaMaxPct: 30,
  },
  {
    id: 'transport',
    labelAr: 'النقل (المؤسسات العمومية للنقل والطيران والموانئ)',
    familyGroup: 'economic',
    defaultCategory: '10',
    sectorAllowancePct: 40,
    sectorAllowanceLabel: 'منحة الاستغلال والسلامة المرورية',
    extraFixedBonusDzd: 3500,
    extraBonusLabel: 'تعويض التنقل والمناوبة',
    merdoudiyaMaxPct: 35,
  },
  {
    id: 'energy_private',
    labelAr: 'الطاقة والمحروقات (سوناطراك / سونلغاز) والقطاع الخاص',
    familyGroup: 'economic',
    defaultCategory: '12',
    sectorAllowancePct: 60,
    sectorAllowanceLabel: 'منحة الإنتاجية والخطر الصناعي (تقديري)',
    extraFixedBonusDzd: 8000,
    extraBonusLabel: 'تعويضات النقل والسلة والامتيازات',
    merdoudiyaMaxPct: 40,
  },
  {
    id: 'workers',
    labelAr: 'العمال المهنيون (OP) وسائقو السيارات والحراس',
    familyGroup: 'admin',
    defaultCategory: '03',
    sectorAllowancePct: 28,
    sectorAllowanceLabel: 'منحة الإضرار والخطر والنظافة',
    extraFixedBonusDzd: 3200,
    extraBonusLabel: 'المنحة الجزافية للخدمات (IFSP)',
    merdoudiyaMaxPct: 30,
  },
];

interface JobRolePreset {
  id: string;
  labelAr: string;
  sectorId: string;
  category: string;
  defaultMerdoudiyaPct: number;
  positionBonusDzd?: number;
  groupAr: string;
}

const JOB_ROLES: JobRolePreset[] = [
  // 1. هيئة التدريس (الأساتذة والمعلمون) — منفصلة تماماً
  { id: 'edu_prof_sec_form', labelAr: 'أستاذ مكوّن في التعليم الثانوي', sectorId: 'education_teaching', category: '16', defaultMerdoudiyaPct: 40, groupAr: 'هيئة التدريس (الأساتذة والمعلمون)' },
  { id: 'edu_prof_sec_main', labelAr: 'أستاذ رئيسي في التعليم الثانوي', sectorId: 'education_teaching', category: '14', defaultMerdoudiyaPct: 40, groupAr: 'هيئة التدريس (الأساتذة والمعلمون)' },
  { id: 'edu_prof_sec', labelAr: 'أستاذ التعليم الثانوي', sectorId: 'education_teaching', category: '13', defaultMerdoudiyaPct: 40, groupAr: 'هيئة التدريس (الأساتذة والمعلمون)' },
  { id: 'edu_prof_mid_form', labelAr: 'أستاذ مكوّن في التعليم المتوسط', sectorId: 'education_teaching', category: '15', defaultMerdoudiyaPct: 40, groupAr: 'هيئة التدريس (الأساتذة والمعلمون)' },
  { id: 'edu_prof_mid_main', labelAr: 'أستاذ رئيسي في التعليم المتوسط', sectorId: 'education_teaching', category: '13', defaultMerdoudiyaPct: 40, groupAr: 'هيئة التدريس (الأساتذة والمعلمون)' },
  { id: 'edu_prof_mid', labelAr: 'أستاذ التعليم المتوسط', sectorId: 'education_teaching', category: '12', defaultMerdoudiyaPct: 40, groupAr: 'هيئة التدريس (الأساتذة والمعلمون)' },
  { id: 'edu_prof_pri_form', labelAr: 'أستاذ مكوّن في المدرسة الابتدائية', sectorId: 'education_teaching', category: '14', defaultMerdoudiyaPct: 40, groupAr: 'هيئة التدريس (الأساتذة والمعلمون)' },
  { id: 'edu_prof_pri_main', labelAr: 'أستاذ رئيسي في المدرسة الابتدائية', sectorId: 'education_teaching', category: '12', defaultMerdoudiyaPct: 40, groupAr: 'هيئة التدريس (الأساتذة والمعلمون)' },
  { id: 'edu_prof_pri', labelAr: 'أستاذ المدرسة الابتدائية', sectorId: 'education_teaching', category: '11', defaultMerdoudiyaPct: 40, groupAr: 'هيئة التدريس (الأساتذة والمعلمون)' },
  { id: 'edu_lab_main', labelAr: 'ملحق رئيسي بالمخبر', sectorId: 'education_teaching', category: '10', defaultMerdoudiyaPct: 30, groupAr: 'هيئة التدريس (الأساتذة والمعلمون)' },

  // 2. موظفو الإدارة والتأطير التربوي — منفصلة تماماً
  { id: 'edu_insp_nat', labelAr: 'مفتش التربية الوطنية', sectorId: 'education_admin', category: '17', defaultMerdoudiyaPct: 40, positionBonusDzd: 8000, groupAr: 'موظفو الإدارة والتأطير التربوي' },
  { id: 'edu_insp_mid', labelAr: 'مفتش التعليم المتوسط / الابتدائي', sectorId: 'education_admin', category: '15', defaultMerdoudiyaPct: 40, positionBonusDzd: 6000, groupAr: 'موظفو الإدارة والتأطير التربوي' },
  { id: 'edu_dir_sec', labelAr: 'مدير ثانوية', sectorId: 'education_admin', category: '16', defaultMerdoudiyaPct: 40, positionBonusDzd: 6500, groupAr: 'موظفو الإدارة والتأطير التربوي' },
  { id: 'edu_dir_mid', labelAr: 'مدير متوسطة', sectorId: 'education_admin', category: '15', defaultMerdoudiyaPct: 40, positionBonusDzd: 5500, groupAr: 'موظفو الإدارة والتأطير التربوي' },
  { id: 'edu_dir_pri', labelAr: 'مدير مدرسة ابتدائية', sectorId: 'education_admin', category: '14', defaultMerdoudiyaPct: 40, positionBonusDzd: 4500, groupAr: 'موظفو الإدارة والتأطير التربوي' },
  { id: 'edu_nazer', labelAr: 'ناظر ثانوية', sectorId: 'education_admin', category: '14', defaultMerdoudiyaPct: 40, positionBonusDzd: 3500, groupAr: 'موظفو الإدارة والتأطير التربوي' },
  { id: 'edu_int_main', labelAr: 'مقتصد رئيسي', sectorId: 'education_admin', category: '14', defaultMerdoudiyaPct: 40, positionBonusDzd: 3000, groupAr: 'موظفو الإدارة والتأطير التربوي' },
  { id: 'edu_int', labelAr: 'مقتصد', sectorId: 'education_admin', category: '13', defaultMerdoudiyaPct: 40, positionBonusDzd: 2500, groupAr: 'موظفو الإدارة والتأطير التربوي' },
  { id: 'edu_int_dep_mgr', labelAr: 'نائب مقتصد مسير', sectorId: 'education_admin', category: '11', defaultMerdoudiyaPct: 35, positionBonusDzd: 2000, groupAr: 'موظفو الإدارة والتأطير التربوي' },
  { id: 'edu_int_dep', labelAr: 'نائب مقتصد', sectorId: 'education_admin', category: '10', defaultMerdoudiyaPct: 35, groupAr: 'موظفو الإدارة والتأطير التربوي' },
  { id: 'edu_cons_main', labelAr: 'مستشار رئيسي للتربية', sectorId: 'education_admin', category: '13', defaultMerdoudiyaPct: 40, positionBonusDzd: 2500, groupAr: 'موظفو الإدارة والتأطير التربوي' },
  { id: 'edu_cons', labelAr: 'مستشار التربية', sectorId: 'education_admin', category: '12', defaultMerdoudiyaPct: 40, positionBonusDzd: 2000, groupAr: 'موظفو الإدارة والتأطير التربوي' },
  { id: 'edu_sup_main', labelAr: 'مشرف رئيسي للتربية', sectorId: 'education_admin', category: '11', defaultMerdoudiyaPct: 35, groupAr: 'موظفو الإدارة والتأطير التربوي' },
  { id: 'edu_sup', labelAr: 'مشرف التربية', sectorId: 'education_admin', category: '10', defaultMerdoudiyaPct: 35, groupAr: 'موظفو الإدارة والتأطير التربوي' },
  { id: 'edu_assist', labelAr: 'مساعد رئيسي للتربية', sectorId: 'education_admin', category: '08', defaultMerdoudiyaPct: 30, groupAr: 'موظفو الإدارة والتأطير التربوي' },

  // 3. الأسلاك المشتركة والإدارة العامة
  { id: 'adm_admin_main', labelAr: 'متصرف رئيسي', sectorId: 'common', category: '14', defaultMerdoudiyaPct: 30, groupAr: 'الأسلاك المشتركة والإدارة العامة' },
  { id: 'adm_admin', labelAr: 'متصرف إداري', sectorId: 'common', category: '12', defaultMerdoudiyaPct: 30, groupAr: 'الأسلاك المشتركة والإدارة العامة' },
  { id: 'adm_eng_it', labelAr: 'مهندس دولة في الإعلام الآلي', sectorId: 'common', category: '13', defaultMerdoudiyaPct: 30, groupAr: 'الأسلاك المشتركة والإدارة العامة' },
  { id: 'adm_ts_it', labelAr: 'تقني سامي في الإعلام الآلي', sectorId: 'common', category: '10', defaultMerdoudiyaPct: 30, groupAr: 'الأسلاك المشتركة والإدارة العامة' },
  { id: 'adm_accountant', labelAr: 'محاسب إداري رئيسي', sectorId: 'common', category: '10', defaultMerdoudiyaPct: 30, groupAr: 'الأسلاك المشتركة والإدارة العامة' },
  { id: 'adm_attach_main', labelAr: 'ملحق رئيسي للإدارة', sectorId: 'common', category: '10', defaultMerdoudiyaPct: 30, groupAr: 'الأسلاك المشتركة والإدارة العامة' },
  { id: 'adm_attach', labelAr: 'ملحق إدارة', sectorId: 'common', category: '09', defaultMerdoudiyaPct: 30, groupAr: 'الأسلاك المشتركة والإدارة العامة' },
  { id: 'adm_sec_main', labelAr: 'كاتب مديرية رئيسي', sectorId: 'common', category: '09', defaultMerdoudiyaPct: 30, groupAr: 'الأسلاك المشتركة والإدارة العامة' },
  { id: 'adm_agent_main', labelAr: 'عون إدارة رئيسي', sectorId: 'common', category: '08', defaultMerdoudiyaPct: 30, groupAr: 'الأسلاك المشتركة والإدارة العامة' },
  { id: 'adm_agent', labelAr: 'عون إدارة', sectorId: 'common', category: '07', defaultMerdoudiyaPct: 30, groupAr: 'الأسلاك المشتركة والإدارة العامة' },
  { id: 'adm_sec', labelAr: 'كاتب مديرية', sectorId: 'common', category: '06', defaultMerdoudiyaPct: 30, groupAr: 'الأسلاك المشتركة والإدارة العامة' },
  { id: 'adm_data_entry', labelAr: 'عون حفظ البيانات (Opérateur de saisie)', sectorId: 'common', category: '05', defaultMerdoudiyaPct: 30, groupAr: 'الأسلاك المشتركة والإدارة العامة' },

  // 4. العمال المهنيون والسائقون والحراس
  { id: 'wrk_op3', labelAr: 'عامل مهني من المستوى الثالث (OP3)', sectorId: 'workers', category: '05', defaultMerdoudiyaPct: 30, groupAr: 'العمال المهنيون والسائقون والحراس' },
  { id: 'wrk_op2', labelAr: 'عامل مهني من المستوى الثاني (OP2)', sectorId: 'workers', category: '03', defaultMerdoudiyaPct: 30, groupAr: 'العمال المهنيون والسائقون والحراس' },
  { id: 'wrk_driver', labelAr: 'سائق سيارة من المستوى الأول / الثاني', sectorId: 'workers', category: '03', defaultMerdoudiyaPct: 30, groupAr: 'العمال المهنيون والسائقون والحراس' },
  { id: 'wrk_guard', labelAr: 'حارس / عون وقاية وأمن', sectorId: 'workers', category: '02', defaultMerdoudiyaPct: 30, groupAr: 'العمال المهنيون والسائقون والحراس' },
  { id: 'wrk_op1', labelAr: 'عامل مهني من المستوى الأول (OP1)', sectorId: 'workers', category: '01', defaultMerdoudiyaPct: 30, groupAr: 'العمال المهنيون والسائقون والحراس' },

  // 5. قطاعات ومؤسسات أخرى
  { id: 'hlth_doc', labelAr: 'طبيب عام في الصحة العمومية', sectorId: 'health', category: '16', defaultMerdoudiyaPct: 40, groupAr: 'قطاعات عمومية واقتصادية أخرى' },
  { id: 'hlth_nurse', labelAr: 'شبه طبي / ممرض رئيسي', sectorId: 'health', category: '11', defaultMerdoudiyaPct: 35, groupAr: 'قطاعات عمومية واقتصادية أخرى' },
  { id: 'hi_prof', labelAr: 'أستاذ محاضر (التعليم العالي)', sectorId: 'higher_ed', category: 'HC1', defaultMerdoudiyaPct: 40, groupAr: 'قطاعات عمومية واقتصادية أخرى' },
  { id: 'muni_state', labelAr: 'متصرف إقليمي / مصلحة الحالة المدنية', sectorId: 'municipalities', category: '10', defaultMerdoudiyaPct: 30, groupAr: 'قطاعات عمومية واقتصادية أخرى' },
  { id: 'cp_agent', labelAr: 'عون / ضابط الحماية المدنية والأمن', sectorId: 'civil_protection', category: '09', defaultMerdoudiyaPct: 35, groupAr: 'قطاعات عمومية واقتصادية أخرى' },
  { id: 'rel_imam', labelAr: 'إمام أستاذ / إمام مدرس', sectorId: 'religious_affairs', category: '12', defaultMerdoudiyaPct: 35, groupAr: 'قطاعات عمومية واقتصادية أخرى' },
  { id: 'pt_agent', labelAr: 'مكلف بالزبائن / تقني البريد والمواصلات', sectorId: 'post_telecom', category: '10', defaultMerdoudiyaPct: 35, groupAr: 'قطاعات عمومية واقتصادية أخرى' },
  { id: 'agr_eng', labelAr: 'مهندس دولة في الفلاحة والغابات', sectorId: 'agriculture_forests', category: '13', defaultMerdoudiyaPct: 30, groupAr: 'قطاعات عمومية واقتصادية أخرى' },
  { id: 'cult_lib', labelAr: 'مكتبي وثائقي أمين محفوظات', sectorId: 'culture', category: '11', defaultMerdoudiyaPct: 30, groupAr: 'قطاعات عمومية واقتصادية أخرى' },
  { id: 'ys_coach', labelAr: 'مربي رئيسي للأنشطة البدنية والرياضية', sectorId: 'youth_sports', category: '12', defaultMerdoudiyaPct: 30, groupAr: 'قطاعات عمومية واقتصادية أخرى' },
  { id: 'vt_prof', labelAr: 'أستاذ التكوين المهني', sectorId: 'vocational_training', category: '12', defaultMerdoudiyaPct: 40, groupAr: 'قطاعات عمومية واقتصادية أخرى' },
  { id: 'jus_clerk', labelAr: 'أمين ضبط رئيسي (العدالة)', sectorId: 'justice', category: '12', defaultMerdoudiyaPct: 35, groupAr: 'قطاعات عمومية واقتصادية أخرى' },
  { id: 'pw_eng', labelAr: 'مهندس الأشغال العمومية والري', sectorId: 'public_works_water', category: '13', defaultMerdoudiyaPct: 30, groupAr: 'قطاعات عمومية واقتصادية أخرى' },
  { id: 'tr_ctrl', labelAr: 'مراقب ومسيّر في قطاع النقل', sectorId: 'transport', category: '10', defaultMerdoudiyaPct: 35, groupAr: 'قطاعات عمومية واقتصادية أخرى' },
  { id: 'en_eng', labelAr: 'مهندس / تقني الطاقة (سوناطراك / سونلغاز)', sectorId: 'energy_private', category: '14', defaultMerdoudiyaPct: 40, positionBonusDzd: 10000, groupAr: 'قطاعات عمومية واقتصادية أخرى' },
];

const JOB_ROLE_GROUPS = Array.from(new Set(JOB_ROLES.map((r) => r.groupAr)));

// Official Algerian Public Service Grid (Categories 01-17 + HC1-HC4)
const CATEGORY_INDICES: Record<string, number> = {
  '01': 250,
  '02': 269,
  '03': 290,
  '04': 313,
  '05': 338,
  '06': 365,
  '07': 398,
  '08': 429,
  '09': 468,
  '10': 503,
  '11': 548,
  '12': 587,
  '13': 628,
  '14': 671,
  '15': 716,
  '16': 763,
  '17': 812,
  HC1: 980,
  HC2: 1045,
  HC3: 1125,
  HC4: 1210,
};

// Official Algerian LF 2022-2026 progressive monthly IRG barème with exact 30k-35k tapering formula
function computeOfficialAlgerianIrg(taxableMonthlyDzd: number): number {
  if (taxableMonthlyDzd <= 30000) return 0;

  const annual = taxableMonthlyDzd * 12;
  let annualTax = 0;

  if (annual > 240000) {
    annualTax += (Math.min(annual, 480000) - 240000) * 0.23;
  }
  if (annual > 480000) {
    annualTax += (Math.min(annual, 960000) - 480000) * 0.27;
  }
  if (annual > 960000) {
    annualTax += (Math.min(annual, 1920000) - 960000) * 0.30;
  }
  if (annual > 1920000) {
    annualTax += (Math.min(annual, 3840000) - 1920000) * 0.33;
  }
  if (annual > 3840000) {
    annualTax += (annual - 3840000) * 0.35;
  }

  const rawMonthlyTax = annualTax / 12;
  const abatement = Math.min(1500, Math.max(1000, rawMonthlyTax * 0.4));
  let monthlyTax = Math.max(0, rawMonthlyTax - abatement);

  // Official LF 2022 tapering between 30,000 and 35,000 DZD: IRG * (137/51) - (27925/8)
  if (taxableMonthlyDzd < 35000) {
    monthlyTax = Math.max(0, monthlyTax * (137 / 51) - 27925 / 8);
  }
  return Math.round(monthlyTax);
}

const fmt = (n: number) => formatDigits(Math.round(n).toLocaleString('en-US'));

export const AlgerianSalaryCalculatorView: React.FC<AlgerianSalaryCalculatorViewProps> = ({ language }) => {
  const [roleId, setRoleId] = useState<string>('edu_prof_mid');
  const [sectorId, setSectorId] = useState<string>('education_teaching');
  const [category, setCategory] = useState<string>('12');
  const [echelon, setEchelon] = useState<number>(3);
  const [zoneBonusPct, setZoneBonusPct] = useState<number>(0);
  const [includeMerdoudiyaMonthly, setIncludeMerdoudiyaMonthly] = useState<boolean>(false);
  const [merdoudiyaPct, setMerdoudiyaPct] = useState<number>(40);
  const [childrenCount, setChildrenCount] = useState<number>(2);
  const [isSingleIncomeSpouse, setIsSingleIncomeSpouse] = useState<boolean>(true);
  const [customAllowanceDzd, setCustomAllowanceDzd] = useState<number>(0);
  const [copiedNotice, setCopiedNotice] = useState(false);

  const activeSector = useMemo(
    () => CIVIL_SECTORS.find((s) => s.id === sectorId) || CIVIL_SECTORS[0],
    [sectorId]
  );

  const activeRole = useMemo(
    () => JOB_ROLES.find((r) => r.id === roleId) || null,
    [roleId]
  );

  const handleSelectSector = (nextId: string) => {
    setSectorId(nextId);
    const found = CIVIL_SECTORS.find((s) => s.id === nextId);
    if (found) {
      setCategory(found.defaultCategory);
      setMerdoudiyaPct(found.merdoudiyaMaxPct);
    }
    const matchingRole = JOB_ROLES.find((r) => r.sectorId === nextId);
    if (matchingRole) {
      setRoleId(matchingRole.id);
      setCustomAllowanceDzd(matchingRole.positionBonusDzd || 0);
    }
  };

  const handleSelectRole = (nextRoleId: string) => {
    setRoleId(nextRoleId);
    const preset = JOB_ROLES.find((r) => r.id === nextRoleId);
    if (!preset) return;
    setSectorId(preset.sectorId);
    setCategory(preset.category);
    setMerdoudiyaPct(preset.defaultMerdoudiyaPct);
    setCustomAllowanceDzd(preset.positionBonusDzd || 0);
  };

  const calculation = useMemo(() => {
    const baseIndex = CATEGORY_INDICES[category] ?? 503;
    const pointValue = 45; // 45 DZD per official index point
    const baseSalary = baseIndex * pointValue;
    const iepPct = Math.min(60, Math.max(0, echelon * 5));
    const iepAmount = Math.round((baseSalary * iepPct) / 100);
    const mainSalary = baseSalary + iepAmount;

    const sectorAllowance = Math.round((baseSalary * activeSector.sectorAllowancePct) / 100);
    const zoneBonus = Math.round((baseSalary * zoneBonusPct) / 100);
    const quarterlyMerdoudiyaGross = Math.round(((mainSalary * merdoudiyaPct) / 100) * 3);
    const monthlyMerdoudiyaShare = includeMerdoudiyaMonthly ? Math.round(quarterlyMerdoudiyaGross / 3) : 0;

    const grossSubjectToCnas =
      mainSalary +
      sectorAllowance +
      zoneBonus +
      activeSector.extraFixedBonusDzd +
      monthlyMerdoudiyaShare +
      Math.max(0, customAllowanceDzd);

    const cnasContribution = Math.round(grossSubjectToCnas * 0.09);
    const taxableIncome = Math.max(0, grossSubjectToCnas - cnasContribution);
    const irgTax = computeOfficialAlgerianIrg(taxableIncome);

    // Family allowances: 300 DZD per child (up to 5) + Single income 800 DZD
    const familyAllowance = Math.min(5, Math.max(0, childrenCount)) * 300 + (isSingleIncomeSpouse ? 800 : 0);
    const netMonthlySalary = Math.max(0, taxableIncome - irgTax + familyAllowance);

    // Exact quarterly Merdoudiya net: CNAS 9% then flat 10% IRG withholding on periodic bonuses
    const quarterlyMerdoudiyaNet = Math.round(quarterlyMerdoudiyaGross * 0.91 * 0.9);
    const monthlyEquivTotal = netMonthlySalary + (includeMerdoudiyaMonthly ? 0 : Math.round(quarterlyMerdoudiyaNet / 3));

    return {
      baseIndex,
      baseSalary,
      iepPct,
      iepAmount,
      mainSalary,
      sectorAllowance,
      zoneBonus,
      grossSubjectToCnas,
      cnasContribution,
      taxableIncome,
      irgTax,
      familyAllowance,
      netMonthlySalary,
      quarterlyMerdoudiyaGross,
      quarterlyMerdoudiyaNet,
      monthlyEquivTotal,
    };
  }, [
    category,
    echelon,
    activeSector,
    zoneBonusPct,
    includeMerdoudiyaMonthly,
    merdoudiyaPct,
    childrenCount,
    isSingleIncomeSpouse,
    customAllowanceDzd,
  ]);

  const handleCopySummary = async () => {
    const summary = [
      `كشف الراتب التقديري — ${activeRole ? activeRole.labelAr : activeSector.labelAr}`,
      `القطاع: ${activeSector.labelAr}`,
      `الصنف: ${category} (الرقم الاستدلالي: ${calculation.baseIndex}) | الدرجة: ${echelon}`,
      `الأجر القاعدي: ${fmt(calculation.baseSalary)} دج`,
      `الخبرة المهنية IEP (${calculation.iepPct}%): ${fmt(calculation.iepAmount)} دج`,
      `المنحة القطاعية + التوثيق + المنطقة: ${fmt(calculation.sectorAllowance + calculation.zoneBonus + activeSector.extraFixedBonusDzd)} دج`,
      `منح إضافية / منصب عالٍ: ${fmt(customAllowanceDzd)} دج`,
      `الأجر الخام الخاضع للاقتطاع: ${fmt(calculation.grossSubjectToCnas)} دج`,
      `الضمان الاجتماعي (CNAS 9%): -${fmt(calculation.cnasContribution)} دج`,
      `الضريبة على الدخل (IRG): -${fmt(calculation.irgTax)} دج`,
      `المنح العائلية والأجر الوحيد: +${fmt(calculation.familyAllowance)} دج`,
      `الأجر الصافي الشهري التقديري: ${fmt(calculation.netMonthlySalary)} دج`,
      `المردودية الفصلية الصافية (بعد 9% CNAS و 10% IRG): ${fmt(calculation.quarterlyMerdoudiyaNet)} دج`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 2500);
    } catch {
      // ignore
    }
  };

  return (
    <div dir={language === 'ar' ? 'rtl' : 'ltr'} className="space-y-5 pb-8">
      {/* Header */}
      <section
        className="rounded-3xl p-5 sm:p-6 text-white space-y-2"
        style={{
          background: 'linear-gradient(135deg, #0F172A 0%, #0F766E 58%, #047857 100%)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="inline-flex items-center gap-2 text-emerald-200 text-xs font-bold">
          <ShieldCheck className="w-4 h-4" />
          <span>الشبكة الاستدلالية الجزائرية · النقطة 45 دج + CNAS 9% + IRG (2022–2026)</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold">
          حاسبة الأجور والرواتب لجميع القطاعات في الجزائر
        </h1>
        <p className="text-xs sm:text-sm text-white/85 leading-relaxed max-w-2xl">
          فصل تام بين هيئة التدريس وموظفي الإدارة مع 18 قطاعاً مهنياً (التربية، الصحة، الأسلاك المشتركة، البلديات، التعليم العالي، الحماية والأمن، البريد، الفلاحة، الشؤون الدينية، العدالة، الطاقة، العمال المهنيون) وحساب دقيق للمردودية الفصلية الصافية.
        </p>
      </section>

      {/* Standalone Role Field Card */}
      <section
        className="rounded-3xl p-4 sm:p-5 space-y-2.5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1.5px solid var(--accent-primary)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <label className="block space-y-1.5 text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
          <span className="flex items-center gap-2" style={{ color: 'var(--accent-primary)' }}>
            <UserCheck className="w-4 h-4" />
            <span>صفة الموظف (خانة مستقلة تضبط القطاع والصنف والمردودية تلقائياً)</span>
          </span>
          <select
            value={roleId}
            onChange={(e) => handleSelectRole(e.target.value)}
            className="w-full min-h-[46px] px-3.5 rounded-xl text-sm outline-none font-bold"
            style={{
              backgroundColor: 'var(--accent-soft)',
              border: '1.5px solid var(--accent-primary)',
              color: 'var(--text-primary)',
            }}
          >
            {JOB_ROLE_GROUPS.map((grp) => (
              <optgroup key={grp} label={grp}>
                {JOB_ROLES.filter((r) => r.groupAr === grp).map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.labelAr} — الصنف {formatDigits(role.category)}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        {activeRole && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
            <span>المجموعة: <strong style={{ color: 'var(--text-primary)' }}>{activeRole.groupAr}</strong></span>
            <span>·</span>
            <span>الصنف: <strong dir="ltr">{formatDigits(category)}</strong></span>
            {activeRole.positionBonusDzd ? (
              <>
                <span>·</span>
                <span>منحة المسؤولية/المنصب: <strong>{fmt(activeRole.positionBonusDzd)} دج</strong></span>
              </>
            ) : null}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Controls Column */}
        <div
          className="lg:col-span-7 rounded-3xl p-5 space-y-4"
          style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <Building2 className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
              <span>تفاصيل القطاع والرتبة والدرجة</span>
            </h2>
            <button
              type="button"
              onClick={() => {
                handleSelectRole('edu_prof_mid');
                setEchelon(3);
                setZoneBonusPct(0);
                setChildrenCount(2);
                setIsSingleIncomeSpouse(true);
                setCustomAllowanceDzd(0);
              }}
              className="min-h-[36px] px-3 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-secondary)' }}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>إعادة الضبط</span>
            </button>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'الكل' },
                  { id: 'education', label: 'التعليم' },
                  { id: 'admin', label: 'الإدارة' },
                  { id: 'services', label: 'الصحة والخدمات' },
                  { id: 'security', label: 'الأمن والحماية' },
                  { id: 'economic', label: 'الاقتصاد' },
                ] as const
              ).map((grp) => (
                <button
                  key={grp.id}
                  type="button"
                  onClick={() => {
                    const firstMatch = CIVIL_SECTORS.find((s) => grp.id === 'all' || s.familyGroup === grp.id);
                    if (firstMatch) handleSelectSector(firstMatch.id);
                  }}
                  className="px-2.5 py-1 rounded-xl text-[11px] font-bold border cursor-pointer transition"
                  style={{
                    backgroundColor: (grp.id === 'all' || activeSector.familyGroup === grp.id) && grp.id !== 'all' ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: (grp.id === 'all' || activeSector.familyGroup === grp.id) && grp.id !== 'all' ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  {grp.label}
                </button>
              ))}
            </div>
            <label className="block space-y-1.5 text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
              <span>القطاع المهني ({formatDigits(CIVIL_SECTORS.length)} قطاعاً)</span>
              <select
                value={sectorId}
                onChange={(e) => handleSelectSector(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl text-sm outline-none"
                style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
              >
                {CIVIL_SECTORS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.labelAr}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1.5 text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                <span>الصنف (Catégorie) والرقم الاستدلالي</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl text-sm tabular-nums outline-none"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
                >
                  {Object.entries(CATEGORY_INDICES).map(([cat, idxVal]) => (
                    <option key={cat} value={cat}>
                      الصنف {formatDigits(cat)} · ({formatDigits(idxVal)} نقطة)
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5 text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                <span>الدرجة المهنية (Échelon 0 – 12)</span>
                <select
                  value={echelon}
                  onChange={(e) => setEchelon(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 rounded-xl text-sm tabular-nums outline-none"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
                >
                  {Array.from({ length: 13 }, (_, i) => i).map((e) => (
                    <option key={e} value={e}>
                      الدرجة {formatDigits(e)} ({formatDigits(e * 5)}% خبرة)
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1.5 text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                <span>علاوة المنطقة / الهضاب / الجنوب</span>
                <select
                  value={zoneBonusPct}
                  onChange={(e) => setZoneBonusPct(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 rounded-xl text-sm outline-none"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
                >
                  <option value={0}>بدون منحة منطقة (0%)</option>
                  <option value={15}>الهضاب العليا ومناطق التضامن (+15%)</option>
                  <option value={25}>الجنوب الأول (+25%)</option>
                  <option value={40}>الجنوب الكبير (+40%)</option>
                </select>
              </label>

              <label className="block space-y-1.5 text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                <span>عدد الأولاد المعالين (300 دج / طفل)</span>
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={childrenCount}
                  onChange={(e) => setChildrenCount(Math.max(0, Math.min(10, Number(e.target.value) || 0)))}
                  className="w-full min-h-[44px] px-3 rounded-xl text-sm tabular-nums outline-none"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1.5 text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                <span>منح إضافية أو منصب عالٍ (دج)</span>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={customAllowanceDzd}
                  onChange={(e) => setCustomAllowanceDzd(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full min-h-[44px] px-3 rounded-xl text-sm tabular-nums outline-none"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
                />
              </label>

              <label className="block space-y-1.5 text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                <span>نسبة منحة المردودية ({formatDigits(merdoudiyaPct)}%)</span>
                <input
                  type="range"
                  min={0}
                  max={activeSector.merdoudiyaMaxPct}
                  step={5}
                  value={merdoudiyaPct}
                  onChange={(e) => setMerdoudiyaPct(Number(e.target.value))}
                  className="w-full mt-2 accent-emerald-600"
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <label className="flex items-center gap-2 text-xs font-bold cursor-pointer" style={{ color: 'var(--text-primary)' }}>
                <input
                  type="checkbox"
                  checked={isSingleIncomeSpouse}
                  onChange={(e) => setIsSingleIncomeSpouse(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600"
                />
                <span>منحة الأجر الوحيد (+800 دج)</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-bold cursor-pointer" style={{ color: 'var(--text-primary)' }}>
                <input
                  type="checkbox"
                  checked={includeMerdoudiyaMonthly}
                  onChange={(e) => setIncludeMerdoudiyaMonthly(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600"
                />
                <span>إدراج المردودية شهرياً في الحساب</span>
              </label>
            </div>
          </div>
        </div>

        {/* Result Payslip Card */}
        <div
          className="lg:col-span-5 rounded-3xl p-5 flex flex-col justify-between gap-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1.5px solid var(--accent-primary)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="space-y-3">
            <div
              className="rounded-2xl p-4 text-center space-y-1.5"
              style={{ backgroundColor: 'var(--accent-soft)' }}
            >
              <div className="text-xs font-bold flex items-center justify-center gap-1.5" style={{ color: 'var(--accent-primary)' }}>
                <Calculator className="w-3.5 h-3.5" />
                <span>صافي الراتب الشهري التقديري</span>
              </div>
              <div dir="ltr" className="text-3xl font-black tabular-nums" style={{ color: 'var(--accent-primary)' }}>
                {fmt(calculation.netMonthlySalary)} DA
              </div>
              <div className="text-xs font-bold tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                + المردودية الصافية كل 3 أشهر: {fmt(calculation.quarterlyMerdoudiyaNet)} دج
              </div>
              {!includeMerdoudiyaMonthly && (
                <div className="text-[11px] font-semibold tabular-nums opacity-85" style={{ color: 'var(--text-muted)' }}>
                  المعدل الشهري شامل المردودية: {fmt(calculation.monthlyEquivTotal)} دج
                </div>
              )}
              <div className="grid grid-cols-2 gap-2 pt-2 mt-2 border-t border-[var(--border-subtle)] text-[11px]">
                <div className="rounded-xl p-2 bg-white/40 dark:bg-black/20">
                  <div className="opacity-75 font-semibold">الصافي السنوي (شاملاً المردودية)</div>
                  <div className="font-black tabular-nums mt-0.5" style={{ color: 'var(--text-primary)' }}>
                    {fmt(calculation.netMonthlySalary * 12 + (includeMerdoudiyaMonthly ? 0 : calculation.quarterlyMerdoudiyaNet * 4))} دج
                  </div>
                </div>
                <div className="rounded-xl p-2 bg-white/40 dark:bg-black/20">
                  <div className="opacity-75 font-semibold">مجموع الاقتطاعات (CNAS+IRG)</div>
                  <div className="font-black tabular-nums text-rose-600 mt-0.5">
                    -{fmt(calculation.cnasContribution + calculation.irgTax)} دج
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              {[
                { label: 'الأجر القاعدي (الرقم الاستدلالي × 45 دج)', val: `+${fmt(calculation.baseSalary)} دج`, cls: '' },
                { label: `تعويض الخبرة المهنية IEP (${formatDigits(calculation.iepPct)}%)`, val: `+${fmt(calculation.iepAmount)} دج`, cls: '' },
                { label: activeSector.sectorAllowanceLabel, val: `+${fmt(calculation.sectorAllowance)} دج`, cls: '' },
                { label: activeSector.extraBonusLabel, val: `+${fmt(activeSector.extraFixedBonusDzd)} دج`, cls: '' },
                ...(customAllowanceDzd > 0
                  ? [{ label: 'منحة المسؤولية / المنصب الإضافية', val: `+${fmt(customAllowanceDzd)} دج`, cls: '' }]
                  : []),
                ...(calculation.zoneBonus > 0
                  ? [{ label: `علاوة المنطقة (${formatDigits(zoneBonusPct)}%)`, val: `+${fmt(calculation.zoneBonus)} دج`, cls: '' }]
                  : []),
                { label: 'الأجر الخام الخاضع للضمان الاجتماعي', val: `${fmt(calculation.grossSubjectToCnas)} دج`, cls: 'font-bold' },
                { label: 'اقتطاع الضمان الاجتماعي (CNAS 9%)', val: `-${fmt(calculation.cnasContribution)} دج`, cls: 'text-rose-600 font-bold' },
                { label: 'الأجر الخاضع للضريبة', val: `${fmt(calculation.taxableIncome)} دج`, cls: '' },
                { label: 'الضريبة على الدخل (IRG 2022–2026)', val: `-${fmt(calculation.irgTax)} دج`, cls: 'text-rose-600 font-bold' },
                { label: 'المنح العائلية والأجر الوحيد', val: `+${fmt(calculation.familyAllowance)} دج`, cls: 'text-emerald-700 font-bold' },
                { label: 'صافي المردودية (بعد 9% CNAS و 10% IRG)', val: `${fmt(calculation.quarterlyMerdoudiyaNet)} دج / 3 أشهر`, cls: 'text-teal-700 font-bold' },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-2 py-1.5 border-b border-[var(--border-subtle)]"
                >
                  <span style={{ color: 'var(--text-secondary)' }}>{row.label}</span>
                  <span className={`tabular-nums shrink-0 ${row.cls}`} style={{ color: row.cls ? undefined : 'var(--text-primary)' }}>
                    {row.val}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => void handleCopySummary()}
              className="flex-1 min-h-[44px] px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
            >
              <Copy className="w-4 h-4" />
              <span>{copiedNotice ? 'تم نسخ كشف الراتب' : 'نسخ كشف الراتب'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[44px] px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
            >
              <Printer className="w-4 h-4" />
              <span>طباعة</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
