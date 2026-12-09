import { useEffect } from 'react';
import { Link } from '../lib/router';
import { applyPageSeo } from '../lib/seo';
import { useStore } from '../context/StoreContext';

export type LegalPageKey =
  | 'privacy-policy'
  | 'terms-and-conditions'
  | 'warranty-policy'
  | 'return-and-refund-policy'
  | 'shipping-policy'
  | 'faq';

const TITLES: Record<LegalPageKey, string> = {
  'privacy-policy': 'Privacy Policy',
  'terms-and-conditions': 'Terms and Conditions',
  'warranty-policy': 'Warranty Policy',
  'return-and-refund-policy': 'Return and Refund Policy',
  'shipping-policy': 'Shipping Policy',
  faq: 'Frequently Asked Questions',
};

export function LegalPage({ pageKey }: { pageKey: LegalPageKey }) {
  const { settings } = useStore();
  const title = TITLES[pageKey];

  useEffect(() => {
    applyPageSeo({
      title: `${title} — Bharat Tech Solutions`,
      description: `${title} for Bharat Tech Solutions, East Vinod Nagar, New Delhi.`,
    });
  }, [title]);

  const policyTextMap: Record<Exclude<LegalPageKey, 'faq'>, string> = {
    'privacy-policy': settings.policies.privacy_policy,
    'terms-and-conditions': settings.policies.terms_and_conditions,
    'warranty-policy': settings.policies.warranty_policy,
    'return-and-refund-policy': settings.policies.return_and_refund_policy,
    'shipping-policy': settings.policies.shipping_policy,
  };

  return (
    <div className="bg-[#F5F4F0] pb-20">
      <div className="border-b border-[#E5E5E5] bg-white">
        <div className="mx-auto max-w-[960px] px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs text-[#777777]">
            <Link to="/" className="hover:text-[#171717]">Home</Link>
            <span>/</span>
            <span className="text-[#171717] font-medium">{title}</span>
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold text-[#171717] sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 text-xs text-[#777777]">
            Bharat Tech Solutions · {settings.address}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[960px] px-4 pt-10 sm:px-6 lg:px-8">
        {pageKey === 'faq' ? (
          <div className="space-y-4">
            {settings.faqs.map((faq) => (
              <article key={faq.question} className="rounded-xl border border-[#E5E5E5] bg-white p-6 space-y-2">
                <h2 className="font-display text-base font-bold text-[#171717]">{faq.question}</h2>
                <p className="text-sm leading-relaxed text-[#777777]">{faq.answer}</p>
              </article>
            ))}
          </div>
        ) : (
          <article className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-10 space-y-5">
            <p className="text-sm leading-relaxed text-[#171717] whitespace-pre-line">
              {policyTextMap[pageKey] || 'Policy content is maintained in the store administration panel.'}
            </p>
            <div className="border-t border-[#E5E5E5] pt-5 text-xs text-[#777777]">
              For questions regarding this policy, call {settings.phone} or visit our East Vinod Nagar store.
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
