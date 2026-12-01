import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { EyeIcon, EyeOffIcon } from '../ui/icons.jsx';

// Экран входа: тот же тёмный «первый экран», что и на сайте
export default function LoginPage() {
  const { session, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  if (session) return <Navigate to="/admin" replace />;

  const validate = () => {
    const e = {};
    if (!email.trim()) e.email = 'Введите email';
    else if (!/^\S+@\S+\.\S+$/.test(email.trim())) e.email = 'Проверьте email: он должен выглядеть как name@mail.com';
    if (!password) e.password = 'Введите пароль';
    return e;
  };

  const onSubmit = async (ev) => {
    ev.preventDefault();
    setFormError('');
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    const res = await signIn(email, password);
    setBusy(false);
    if (res.error) setFormError(res.error);
    else navigate(location.state?.from || '/admin', { replace: true });
  };

  return (
    <div className="adm-login">
      <div className="adm-login__bg" aria-hidden="true">
        <img src="/images/hero-mera.jpg" alt="" />
      </div>

      <form className="adm-login__card" onSubmit={onSubmit} noValidate>
        <div className="adm-login__logo">MERÀ</div>
        <span className="eyebrow">Панель управления</span>
        <h1 className="adm-login__title">
          Добро <em>пожаловать</em>
        </h1>
        <p className="adm-login__text">Войдите, чтобы обновить меню, галерею и акции кофейни</p>

        <div className={`adm-field adm-field--dark${errors.email ? ' has-error' : ''}`}>
          <label htmlFor="adm-email">Email</label>
          <input
            id="adm-email"
            type="email"
            autoComplete="username"
            placeholder="name@mail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'adm-email-err' : undefined}
          />
          {errors.email && (
            <p className="adm-field__err" id="adm-email-err">
              {errors.email}
            </p>
          )}
        </div>

        <div className={`adm-field adm-field--dark${errors.password ? ' has-error' : ''}`}>
          <label htmlFor="adm-pass">Пароль</label>
          <div className="adm-field__pass">
            <input
              id="adm-pass"
              type={show ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Ваш пароль"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? 'adm-pass-err' : undefined}
            />
            <button
              type="button"
              className="adm-field__eye"
              onClick={() => setShow((v) => !v)}
              aria-label={show ? 'Скрыть пароль' : 'Показать пароль'}
              aria-pressed={show}
            >
              {show ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
          {errors.password && (
            <p className="adm-field__err" id="adm-pass-err">
              {errors.password}
            </p>
          )}
        </div>

        {formError && (
          <p className="adm-login__error" role="alert">
            {formError}
          </p>
        )}

        <button className="btn btn--primary adm-login__submit" type="submit" disabled={busy}>
          {busy ? 'Входим…' : 'Войти'}
        </button>

        <p className="adm-login__note">
          Демо-режим: вход проверочный и не защищает данные, они хранятся только в этом браузере
        </p>
      </form>
    </div>
  );
}
