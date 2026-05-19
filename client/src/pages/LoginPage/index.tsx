import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { loginApi, registerApi } from "../../api/auth.api";
import { setAuthToken } from "../../api/authToken";

type AuthMode = "login" | "register";

function getSubmitText(mode: AuthMode) {
  return mode === "register" ? "注册并登录" : "登录";
}

function getPasswordIconClass(showPassword: boolean) {
  return showPassword ? "icon-eye" : "icon-eye-closed";
}

function runAuthPageSelfTests() {
  console.assert(
    getSubmitText("register") === "注册并登录",
    "注册模式按钮文案应为：注册并登录",
  );
  console.assert(
    getSubmitText("login") === "登录",
    "登录模式按钮文案应为：登录",
  );
  console.assert(
    getPasswordIconClass(true) === "icon-eye",
    "密码可见时应显示睁眼图标",
  );
  console.assert(
    getPasswordIconClass(false) === "icon-eye-closed",
    "密码隐藏时应显示闭眼图标",
  );
}

if (typeof window !== "undefined" && import.meta.env.DEV) {
  runAuthPageSelfTests();
}

export default function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<AuthMode>("register");
  const [username, setUsername] = useState("admin1");
  const [password, setPassword] = useState("123456");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isRegister = mode === "register";

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setIsSubmitting(true);
    setError(null);

    try {
      const payload = {
        username: username.trim(),
        password,
      };
      const response = isRegister
        ? await registerApi(payload)
        : await loginApi(payload);

      setAuthToken(response.token);
      navigate("/editor", { replace: true });
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "登录失败，请稍后重试",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#eef5ff] px-5 py-10 text-slate-900">
      <section className="w-full max-w-[600px] rounded-[24px] bg-white px-14 py-14 shadow-[0_24px_70px_rgba(91,117,152,0.18)] max-sm:px-7">
        <header className="text-center">
          <h1 className="text-[30px] font-bold leading-tight text-black">
            在线海报设计
          </h1>
          <p className="mt-2 text-[17px] text-[#526681]">
            登录后编辑内容将自动保存到服务器
          </p>
        </header>

        <div className="mt-10 grid h-[72px] grid-cols-2 rounded-[14px] bg-[#edf2f8] p-1.5 text-[20px] font-medium">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`rounded-[12px] transition ${
              mode === "login"
                ? "bg-white text-[#ff0a83] shadow-[0_4px_12px_rgba(37,52,75,0.08)]"
                : "text-[#526681] hover:text-slate-700"
            }`}
          >
            登录
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`rounded-[12px] transition ${
              isRegister
                ? "bg-white text-[#ff0a83] shadow-[0_4px_12px_rgba(37,52,75,0.08)]"
                : "text-[#526681] hover:text-slate-700"
            }`}
          >
            注册
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-10 space-y-9">
          <label className="block" htmlFor="username">
            <span className="text-[21px] font-bold text-black">
              <span className="mr-1 text-[#ff4d4f]">*</span>
              用户名
            </span>
            <div className="mt-4 flex h-[60px] items-center rounded-[12px] border border-[#cdd5df] bg-[#eaf2ff] px-4 transition focus-within:border-[#1f7afe] focus-within:ring-4 focus-within:ring-[#1f7afe]/10">
              <input
                id="username"
                value={username}
                onChange={(event) => {
                  setUsername(event.target.value);
                  setError(null);
                }}
                autoComplete="username"
                required
                placeholder="请输入用户名"
                className="h-[34px] min-w-0 flex-1 bg-transparent px-0 text-[24px] text-black outline-none"
              />
              <span className="ml-3 flex h-10 w-10 shrink-0 items-center justify-center text-[#8c8c8c]">
                <i
                  aria-hidden="true"
                  className="iconfont icon-user !text-[28px] leading-none"
                />
              </span>
            </div>
          </label>

          <label className="block" htmlFor="password">
            <span className="text-[21px] font-bold text-black">
              <span className="mr-1 text-[#ff4d4f]">*</span>
              密码
            </span>
            <div className="mt-4 flex h-[60px] items-center rounded-[12px] border border-[#d6d6d6] bg-white px-4 focus-within:border-[#1f7afe] focus-within:ring-4 focus-within:ring-[#1f7afe]/10">
              <input
                id="password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError(null);
                }}
                autoComplete={isRegister ? "new-password" : "current-password"}
                required
                type={showPassword ? "text" : "password"}
                placeholder="请输入密码"
                className="h-[34px] min-w-0 flex-1 bg-transparent px-0 text-[24px] text-black outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="ml-3 flex h-10 w-10 shrink-0 items-center justify-center text-[#8c8c8c] transition hover:text-[#526681]"
                aria-label={showPassword ? "隐藏密码" : "显示密码"}
              >
                <i
                  aria-hidden="true"
                  className={`iconfont ${getPasswordIconClass(showPassword)} !text-[28px] leading-none`}
                />
              </button>
            </div>
          </label>

          {error ? (
            <p className="-mt-4 text-[15px] font-medium text-[#ef4444]">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="h-[62px] w-full rounded-[12px] bg-[#1f7afe] text-[24px] font-medium text-white shadow-[0_8px_18px_rgba(31,122,254,0.22)] transition hover:bg-[#176de8] focus:outline-none focus:ring-4 focus:ring-[#1f7afe]/25 disabled:cursor-not-allowed disabled:bg-[#9dccff]"
          >
            {isSubmitting ? "处理中..." : getSubmitText(mode)}
          </button>
        </form>
      </section>
    </main>
  );
}
