export interface MarketingCard {
  title: string;
  description: string;
}

export interface HowItWorksStep extends MarketingCard {
  step: string;
}

export interface PlanPreview extends MarketingCard {
  meta: string;
}

export interface ProgressMetric {
  value: string;
  label: string;
}
