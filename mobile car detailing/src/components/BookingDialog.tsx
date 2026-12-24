import { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, MessageCircle, X } from 'lucide-react';
import { siteConfig } from '../data/siteConfig';
import {
  buildSafeWhatsAppUrl,
  sanitizeText,
  validateBookingInput,
} from '../utils/validation';

export type VehicleSizeId = (typeof siteConfig.vehicleSizes)[number]['id'];

interface BookingDialogProps {
  isOpen: boolean;
  initialPackageId: string;
  initialVehicleSize: VehicleSizeId;
  initialAddOns: string[];
  onClose: () => void;
}

export function BookingDialog({
  isOpen,
  initialPackageId,
  initialVehicleSize,
  initialAddOns,
  onClose,
}: BookingDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [packageId, setPackageId] = useState(initialPackageId);
  const [vehicleSize, setVehicleSize] = useState<VehicleSizeId>(initialVehicleSize);
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>(initialAddOns);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [carModel, setCarModel] = useState('');
  const [slot, setSlot] = useState('Morning (8:00 AM – 11:30 AM)');
  const [submitted, setSubmitted] = useState(false);

  // Sync incoming selection when modal opens
  useEffect(() => {
    setPackageId(initialPackageId);
    setVehicleSize(initialVehicleSize);
    setSelectedAddOns(initialAddOns);
    setSubmitted(false);
  }, [initialPackageId, initialVehicleSize, initialAddOns, isOpen]);

  // Open / close native <dialog>
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Handle native close event + closedby fallback for Safari/older browsers
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('close', handleClose);

    let cleanupFallback: (() => void) | undefined;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      const onDown = (e: PointerEvent) => {
        pressedOutside = outside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && outside(e)) dialog.close();
      };
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
      cleanupFallback = () => {
        dialog.removeEventListener('pointerdown', onDown);
        dialog.removeEventListener('pointerup', onUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      cleanupFallback?.();
    };
  }, [onClose]);

  // Sync aria-invalid and error descriptions with :user-invalid (Modern Web Guidance)
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;

    const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
    const fields = form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
      'input, select, textarea'
    );

    const linkError = (el: HTMLElement, shown: boolean) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    fields.forEach((el) => el.setAttribute('aria-invalid', 'false'));

    const syncField = (el: EventTarget | null) => {
      if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement)) {
        return;
      }
      const isInvalid = supportsUserInvalid
        ? el.matches(':user-invalid')
        : !el.validity.valid;
      if (!supportsUserInvalid) {
        el.classList.toggle('user-invalid-fallback', isInvalid);
      }
      el.setAttribute('aria-invalid', isInvalid ? 'true' : 'false');
      linkError(el, isInvalid);
    };

    const onBlur = (e: FocusEvent) => syncField(e.target);
    const onInput = (e: Event) => {
      const target = e.target as HTMLElement;
      if (target?.getAttribute('aria-invalid') === 'true') syncField(target);
    };
    const onInvalid = (e: Event) => syncField(e.target);

    form.addEventListener('blur', onBlur, true);
    form.addEventListener('input', onInput);
    form.addEventListener('invalid', onInvalid, true);

    return () => {
      form.removeEventListener('blur', onBlur, true);
      form.removeEventListener('input', onInput);
      form.removeEventListener('invalid', onInvalid, true);
    };
  }, [submitted, isOpen]);

  const toggleAddOn = (id: string) => {
    setSelectedAddOns((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const activePackage =
    siteConfig.packages.find((p) => p.id === packageId) ?? siteConfig.packages[1];

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;

    const cleanName = sanitizeText(name, 100);
    const cleanPhone = sanitizeText(phone, 20);
    const cleanAddress = sanitizeText(address, 300);
    const cleanCarModel = sanitizeText(carModel, 80);

    const validationErrors = validateBookingInput({
      name: cleanName,
      phone: cleanPhone,
      address: cleanAddress,
      carModel: cleanCarModel,
    });

    const nameEl = form.elements.namedItem('name') as HTMLInputElement | null;
    const phoneEl = form.elements.namedItem('phone') as HTMLInputElement | null;
    const addressEl = form.elements.namedItem('address') as HTMLTextAreaElement | null;

    nameEl?.setCustomValidity(validationErrors.name ?? '');
    phoneEl?.setCustomValidity(validationErrors.phone ?? '');
    addressEl?.setCustomValidity(validationErrors.address ?? '');

    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector<HTMLElement>(':invalid');
      firstInvalid?.focus();
      return;
    }

    setName(cleanName);
    setPhone(cleanPhone);
    setAddress(cleanAddress);
    setCarModel(cleanCarModel);
    setSubmitted(true);
  };

  const addOnNames = siteConfig.addOns
    .filter((a) => selectedAddOns.includes(a.id))
    .map((a) => a.name);

  const whatsappMessage =
    `Hi ${siteConfig.brand.name}, I'd like to book a doorstep detail:\n` +
    `• Package: ${activePackage.name} (${activePackage.prices[vehicleSize]})\n` +
    `• Vehicle: ${sanitizeText(carModel, 80) || vehicleSize}\n` +
    `• Add-ons: ${addOnNames.length ? addOnNames.join(', ') : 'None'}\n` +
    `• Preferred Slot: ${slot}\n` +
    `• Name: ${sanitizeText(name, 100)}\n` +
    `• Phone: ${sanitizeText(phone, 20)}\n` +
    `• Location: ${sanitizeText(address, 300)}`;

  const whatsappUrl = buildSafeWhatsAppUrl(siteConfig.brand.whatsappNumber, whatsappMessage);

  return (
    <dialog
      ref={dialogRef}
      id="booking-dialog"
      closedby="any"
      aria-labelledby="booking-modal-title"
      className="editorial-modal m-auto w-[min(38rem,calc(100dvw-1.5rem))] max-h-[90dvh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/95 px-6 py-4 backdrop-blur-sm">
        <div>
          <h2 id="booking-modal-title" className="font-display text-xl font-bold text-slate-900">
            Book Doorstep Detailing
          </h2>
          <p className="text-xs text-slate-500">
            No advance payment · Pay only after daylight inspection
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close booking dialog"
          className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="p-6">
        {submitted ? (
          <div role="status" aria-live="polite" className="space-y-6 py-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Request Ready for {name}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
                We’ve prepared your <strong>{activePackage.name}</strong> summary for{' '}
                <strong>{carModel || vehicleSize}</strong> ({slot}). Tap below to send directly on
                WhatsApp for instant crew dispatch confirmation.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#FAF9F6] p-4 text-left text-sm">
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Package</span>
                <span className="font-semibold text-slate-900">
                  {activePackage.name} ({activePackage.prices[vehicleSize]})
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Preferred Slot</span>
                <span className="font-medium text-slate-900">{slot}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Location</span>
                <span className="max-w-[16rem] truncate font-medium text-slate-900">{address}</span>
              </div>
              {addOnNames.length > 0 && (
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Add-ons</span>
                  <span className="max-w-[16rem] text-right font-medium text-slate-900">
                    {addOnNames.join(', ')}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Confirm on WhatsApp
              </a>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Package + Vehicle Summary */}
            <fieldset className="space-y-3 rounded-xl border border-slate-200 bg-[#FAF9F6] p-4">
              <legend className="px-1 text-xs font-semibold tracking-wider text-slate-600 uppercase">
                Service Selection
              </legend>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="booking-package" className="block text-sm font-medium text-slate-800">
                    Package
                  </label>
                  <select
                    id="booking-package"
                    name="package"
                    value={packageId}
                    onChange={(e) => setPackageId(e.target.value)}
                    className="form-control mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 text-slate-900"
                  >
                    {siteConfig.packages.map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>
                        {pkg.name} ({pkg.prices[vehicleSize]})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="booking-size" className="block text-sm font-medium text-slate-800">
                    Vehicle Category
                  </label>
                  <select
                    id="booking-size"
                    name="vehicleSize"
                    value={vehicleSize}
                    onChange={(e) => setVehicleSize(e.target.value as VehicleSizeId)}
                    className="form-control mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 text-slate-900"
                  >
                    {siteConfig.vehicleSizes.map((sz) => (
                      <option key={sz.id} value={sz.id}>
                        {sz.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-slate-600">Optional Add-ons</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {siteConfig.addOns.map((addon) => {
                    const checked = selectedAddOns.includes(addon.id);
                    return (
                      <label
                        key={addon.id}
                        className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                          checked
                            ? 'border-blue-700 bg-blue-50 text-blue-800'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAddOn(addon.id)}
                          className="accent-blue-700"
                        />
                        <span>{addon.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </fieldset>

            {/* Customer Details */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="customer-name" className="block text-sm font-medium text-slate-800">
                  Full name <span aria-hidden="true" className="text-red-600">*</span>
                </label>
                <input
                  id="customer-name"
                  name="name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  autoFocus
                  autoComplete="name"
                  enterKeyHint="next"
                  value={name}
                  onChange={(e) => {
                    e.currentTarget.setCustomValidity('');
                    setName(e.target.value);
                  }}
                  data-error="name-error"
                  placeholder="e.g. Arjun Menon"
                  className="form-control mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-slate-900"
                />
                <p id="name-error" className="error-msg mt-1.5 items-center gap-1.5 text-xs font-medium text-red-600">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Error: Please enter your name.</span>
                </p>
              </div>

              <div>
                <label htmlFor="customer-phone" className="block text-sm font-medium text-slate-800">
                  Phone / WhatsApp <span aria-hidden="true" className="text-red-600">*</span>
                </label>
                <p id="phone-hint" className="mt-0.5 text-xs text-slate-500">
                  10-digit mobile number for arrival updates
                </p>
                <input
                  id="customer-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  required
                  maxLength={20}
                  pattern="[+\d\s\-()]{10,20}"
                  autoComplete="tel"
                  enterKeyHint="next"
                  aria-describedby="phone-hint"
                  data-error="phone-error"
                  value={phone}
                  onChange={(e) => {
                    e.currentTarget.setCustomValidity('');
                    setPhone(e.target.value);
                  }}
                  placeholder="+91 98765 43210"
                  className="form-control mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-slate-900"
                />
                <p id="phone-error" className="error-msg mt-1.5 items-center gap-1.5 text-xs font-medium text-red-600">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Error: Enter a valid 10-digit phone number.</span>
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="car-model" className="block text-sm font-medium text-slate-800">
                  Car make &amp; model
                </label>
                <input
                  id="car-model"
                  name="carModel"
                  type="text"
                  maxLength={80}
                  enterKeyHint="next"
                  value={carModel}
                  onChange={(e) => setCarModel(e.target.value)}
                  placeholder="e.g. Honda City / Creta"
                  className="form-control mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-slate-900"
                />
              </div>

              <div>
                <label htmlFor="preferred-slot" className="block text-sm font-medium text-slate-800">
                  Preferred time window
                </label>
                <select
                  id="preferred-slot"
                  name="slot"
                  value={slot}
                  onChange={(e) => setSlot(e.target.value)}
                  className="form-control mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 text-slate-900"
                >
                  <option>Morning (8:00 AM – 11:30 AM)</option>
                  <option>Midday (12:00 PM – 3:30 PM)</option>
                  <option>Evening (4:00 PM – 7:00 PM)</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="service-address" className="block text-sm font-medium text-slate-800">
                Doorstep address / locality <span aria-hidden="true" className="text-red-600">*</span>
              </label>
              <p id="address-hint" className="mt-0.5 text-xs text-slate-500">
                Apartment name, street, or office parking landmark
              </p>
              <textarea
                id="service-address"
                name="address"
                rows={2}
                required
                minLength={5}
                maxLength={300}
                autoComplete="street-address"
                enterKeyHint="done"
                aria-describedby="address-hint"
                data-error="address-error"
                value={address}
                onChange={(e) => {
                  e.currentTarget.setCustomValidity('');
                  setAddress(e.target.value);
                }}
                placeholder="e.g. Skyline Bay, Kakkanad (Covered basement parking)"
                className="form-control mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900"
              />
              <p id="address-error" className="error-msg mt-1.5 items-center gap-1.5 text-xs font-medium text-red-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Error: Please enter your doorstep locality or address.</span>
              </p>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-xl bg-blue-700 px-6 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-800"
              >
                Request Doorstep Slot · {activePackage.prices[vehicleSize]}
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
