import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, KeyRound, Phone, ShieldCheck } from 'lucide-react';
import {
  COUNTRY_CODES,
  otpVerificationSchema,
  phoneRequestSchema,
  type OtpVerificationValues,
  type PhoneRequestInput,
  type PhoneRequestValues,
} from '../schemas/auth.schemas';
import { usePhoneAuth } from '../hooks/usePhoneAuth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { AuthUser } from '@/types/awards.types';

interface PhoneAuthFlowProps {
  heading?: string;
  description?: string;
  submitLabel?: string;
  onAuthenticated: (user: AuthUser) => void;
  onCancel?: () => void;
}

export function PhoneAuthFlow({
  heading = 'Verifica tu número celular',
  description = 'Enviaremos un código SMS único para garantizar un voto justo por persona.',
  submitLabel = 'Confirmar código',
  onAuthenticated,
  onCancel,
}: PhoneAuthFlowProps) {
  const {
    step,
    recaptchaContainerId,
    targetPhoneMasked,
    isSending,
    isVerifying,
    error,
    sendCode,
    verifyCode,
    resetFlow,
  } = usePhoneAuth();

  const phoneForm = useForm<PhoneRequestInput, unknown, PhoneRequestValues>({
    resolver: zodResolver(phoneRequestSchema),
    defaultValues: {
      countryCode: '+52',
      localNumber: '',
    },
  });

  const otpForm = useForm<OtpVerificationValues>({
    resolver: zodResolver(otpVerificationSchema),
    defaultValues: {
      code: '',
    },
  });

  const handlePhoneSubmit = phoneForm.handleSubmit(async (values) => {
    const e164 = `${values.countryCode}${values.localNumber}`;
    await sendCode(e164);
  });

  const handleOtpSubmit = otpForm.handleSubmit(async (values) => {
    const authenticatedUser = await verifyCode(values.code);
    if (authenticatedUser) {
      onAuthenticated(authenticatedUser);
    }
  });

  return (
    <div className="space-y-5">
      {/* Invisible reCAPTCHA mount target */}
      <div id={recaptchaContainerId} />

      <div className="rounded-2xl border border-gold-500/30 bg-gold-300/20 p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold-metallic text-espresso-900">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-display text-base font-semibold text-espresso-900">{heading}</h3>
            <p className="mt-0.5 text-xs leading-relaxed text-taupe-600">{description}</p>
          </div>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50/90 px-4 py-3 text-xs font-medium text-red-800"
        >
          {error}
        </div>
      ) : null}

      <AnimatePresence mode="wait">
        {step === 'phone' ? (
          <motion.form
            key="phone-step"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 12 }}
            transition={{ duration: 0.2 }}
            onSubmit={handlePhoneSubmit}
            className="space-y-4"
            noValidate
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[135px_1fr]">
              <div className="space-y-1.5">
                <label
                  htmlFor="country-code-select"
                  className="block text-xs font-semibold uppercase tracking-wider text-taupe-600"
                >
                  Lada
                </label>
                <select
                  id="country-code-select"
                  {...phoneForm.register('countryCode')}
                  className="w-full rounded-xl border border-sand-200 bg-white/85 px-3 py-2.5 text-sm font-medium text-espresso-900 transition-all focus:border-gold-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-500/25"
                >
                  {COUNTRY_CODES.map((item) => (
                    <option key={item.code} value={item.code}>
                      {item.flag} {item.label}
                    </option>
                  ))}
                </select>
              </div>

              <Input
                label="Número celular (10 dígitos)"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder="55 1234 5678"
                maxLength={14}
                error={phoneForm.formState.errors.localNumber?.message}
                {...phoneForm.register('localNumber')}
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              {onCancel ? (
                <Button variant="ghost" onClick={onCancel}>
                  Cancelar
                </Button>
              ) : null}
              <Button
                type="submit"
                variant="primary"
                isLoading={isSending}
                leftIcon={<Phone className="h-4 w-4" />}
              >
                Enviar código SMS
              </Button>
            </div>
          </motion.form>
        ) : (
          <motion.form
            key="otp-step"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.2 }}
            onSubmit={handleOtpSubmit}
            className="space-y-4"
            noValidate
          >
            <div className="rounded-xl border border-sand-200 bg-white/80 px-4 py-3 text-xs text-taupe-600">
              Código enviado a{' '}
              <strong className="font-semibold text-espresso-900">{targetPhoneMasked}</strong>
            </div>

            <Input
              label="Código de verificación (6 dígitos)"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="123456"
              maxLength={6}
              className="text-center text-lg font-bold tracking-[0.35em]"
              error={otpForm.formState.errors.code?.message}
              {...otpForm.register('code')}
            />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
                onClick={() => {
                  otpForm.reset();
                  resetFlow();
                }}
              >
                Cambiar número
              </Button>

              <Button
                type="submit"
                variant="primary"
                isLoading={isVerifying}
                leftIcon={<KeyRound className="h-4 w-4" />}
              >
                {submitLabel}
              </Button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
