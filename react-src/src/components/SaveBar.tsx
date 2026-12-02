import { __ } from '@wordpress/i18n';
import { createContext, useContext } from 'react';
import { createPortal } from 'react-dom';
import { Button } from './ui';

/** The right-hand side of the breadcrumb strip (see App.tsx); screens with a form portal their save button into it. */
export const ActionSlot = createContext<HTMLElement | null>(null);

/**
 * "Unsaved changes" chip + Save button in the top action bar, like Cookie Consent Manager's Publish.
 * The button submits the form `formId` from outside it.
 */
export function SaveBar({ formId, saving, dirty }: { formId: string; saving: boolean; dirty: boolean }) {
  const slot = useContext(ActionSlot);
  if (!slot) return null;
  return createPortal(
    <>
      {dirty && (
        <span className="lal-rounded-full lal-bg-amber-100 lal-px-2.5 lal-py-1 lal-text-xs lal-font-medium lal-text-amber-900">
          {__('Unsaved changes', 'web357-limit-active-logins')}
        </span>
      )}
      <Button type="submit" form={formId} variant="success" disabled={saving} className={dirty ? 'lal-animate-glow' : undefined}>
        {saving ? __('Saving…', 'web357-limit-active-logins') : __('Save settings', 'web357-limit-active-logins')}
      </Button>
    </>,
    slot,
  );
}
