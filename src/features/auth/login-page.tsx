import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';

import { useAuth } from '@/app/use-auth';
import { Button, Field, Input } from '@/components/ui/primitives';
import { ApiError } from '@/lib/api';

import { LoginShowcase } from './login-showcase';

const loginSchema = z.object({
  email: z.string().min(1, 'Informe seu e-mail.').email('Informe um e-mail válido.'),
  password: z.string().min(1, 'Informe sua senha.'),
});

type LoginValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const submit = form.handleSubmit(async (values) => {
    try {
      await login.mutateAsync(values);
      toast.success('Bem-vindo de volta.');
      navigate(from, { replace: true });
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Não foi possível entrar agora.';
      form.setError('root', { message });
    }
  });

  return (
    <div className="grid min-h-screen bg-paper lg:grid-cols-[1.15fr_1fr]">
      {/* Animated brand panel */}
      <section className="relative hidden overflow-hidden bg-moss-800 px-12 py-10 text-paper lg:flex lg:flex-col xl:px-16">
        <div className="pointer-events-none absolute -top-32 -right-24 size-[28rem] rounded-full border border-moss-600/50" />
        <div className="pointer-events-none absolute top-8 right-4 size-64 rounded-full border border-moss-600/40" />
        <div className="pointer-events-none absolute -bottom-40 -left-32 size-[26rem] rounded-full border border-moss-600/40" />

        <div className="relative mb-10 flex items-center gap-3">
          <img src="/hestia-logo.svg" alt="" className="size-11 shrink-0" />
          <div>
            <p className="font-serif text-2xl font-semibold">Héstia</p>
            <p className="text-[11px] tracking-[0.18em] text-moss-200 uppercase">
              Gestão de condomínio
            </p>
          </div>
        </div>

        <div className="relative flex-1">
          <LoginShowcase />
        </div>
      </section>

      {/* Sign-in form */}
      <section className="flex flex-col">
        {/* Compact brand band for small screens */}
        <div className="relative overflow-hidden bg-moss-800 px-6 pt-10 pb-12 text-paper lg:hidden">
          <div className="pointer-events-none absolute -top-16 -right-12 size-56 rounded-full border border-moss-600/50" />
          <div className="relative flex items-center gap-3">
            <img src="/hestia-logo.svg" alt="" className="size-11 shrink-0" />
            <div>
              <p className="font-serif text-2xl font-semibold">Héstia</p>
              <p className="text-[11px] tracking-[0.18em] text-moss-200 uppercase">
                Gestão de condomínio
              </p>
            </div>
          </div>
          <p className="relative mt-6 max-w-xs font-serif text-xl leading-snug">
            Encomendas, reservas, visitantes e avisos num só lugar.
          </p>
        </div>

        <div className="relative -mt-6 flex flex-1 items-start justify-center px-5 pb-10 sm:px-10 lg:mt-0 lg:items-center lg:py-12">
          <div className="w-full max-w-md space-y-7 rounded-2xl border border-line bg-paper-soft p-7 shadow-card sm:p-9 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-[0.18em] text-moss-600 uppercase">
                Acesso ao condomínio
              </p>
              <h2 className="text-3xl font-semibold text-ink">Bem-vindo de volta</h2>
              <p className="text-sm text-muted">
                Entre com o e-mail e a senha que o seu condomínio te entregou.
              </p>
            </div>

            <form className="space-y-5" onSubmit={submit} noValidate>
              <Field label="E-mail" htmlFor="email" error={form.formState.errors.email?.message}>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
                  <Input
                    id="email"
                    type="email"
                    autoComplete="username"
                    autoFocus
                    placeholder="voce@condominio.com"
                    className="h-12 pl-10 text-base"
                    {...form.register('email')}
                  />
                </div>
              </Field>

              <Field
                label="Senha"
                htmlFor="password"
                error={form.formState.errors.password?.message}
              >
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Sua senha"
                    className="h-12 pr-12 pl-10 text-base"
                    {...form.register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted transition-colors hover:bg-paper-deep hover:text-ink"
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </Field>

              {form.formState.errors.root?.message ? (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
                >
                  {form.formState.errors.root.message}
                </div>
              ) : null}

              <Button type="submit" size="lg" className="h-12 w-full" disabled={login.isPending}>
                {login.isPending ? 'Entrando…' : 'Entrar'}
                {!login.isPending ? <ArrowRight className="size-4" /> : null}
              </Button>
            </form>

            <p className="border-t border-line pt-5 text-center text-sm text-muted">
              Esqueceu a senha ou não tem acesso? <br className="sm:hidden" />
              <span className="font-medium text-ink-soft">
                Fale com a administração do condomínio.
              </span>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
