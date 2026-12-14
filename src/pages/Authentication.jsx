import { useState } from "react";

const Authentication = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8F4F0] text-[#201F24] flex flex-col lg:flex-row p-0 lg:p-5 font-['Public_Sans',sans-serif]">
      <header className="lg:hidden bg-[#201F24] py-6 px-4 rounded-b-lg flex justify-center">
        <span className="text-white text-[26px] font-bold tracking-tight">
          finance
        </span>
      </header>
      <aside className="hidden lg:flex lg:w-[560px] shrink-0 bg-[#201F24] rounded-xl p-10 flex-col justify-between text-white relative overflow-hidden">
        <span className="text-[28px] font-bold tracking-tight z-10">
          finance
        </span>
        <div className="my-auto flex items-center justify-center z-10">
          <div className="w-full h-80 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center text-sm text-[#B3B3B3]">
            Illustration Asset
          </div>
        </div>
        <div className="space-y-6 z-10">
          <h2 className="text-[32px] font-bold leading-[1.2]">
            Keep track of your money and save for your future
          </h2>
          <p className="text-[14px] leading-[1.5] text-white/90">
            Personal finance app puts you in control of your spending. Track
            transactions, set budgets, and add to savings pots easily.
          </p>
        </div>
      </aside>
      <main className="flex-1 flex items-center justify-center px-4 py-8 lg:px-10">
        <div className="w-full max-w-[560px] bg-white rounded-xl p-6 sm:p-8 shadow-sm">
          <h1 className="text-[32px] font-bold leading-[1.2] mb-8">
            {isLogin ? "Login" : "Sign Up"}
          </h1>

          <form className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-[12px] font-bold text-[#696868] mb-1">
                  Name
                </label>
                <input
                  type="text"
                  className="w-full h-[45px] px-5 rounded-lg border border-[#98908B] text-[14px] focus:outline-none focus:border-[#201F24]"
                />
              </div>
            )}

            <div>
              <label className="block text-[12px] font-bold text-[#696868] mb-1">
                Email
              </label>
              <input
                type="email"
                className="w-full h-[45px] px-5 rounded-lg border border-[#98908B] text-[14px] focus:outline-none focus:border-[#201F24]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#696868] mb-1">
                {isLogin ? "Password" : "Create Password"}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  className="w-full h-[45px] pl-5 pr-12 rounded-lg border border-[#98908B] text-[14px] focus:outline-none focus:border-[#201F24]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#696868] hover:text-[#201F24]"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M8 3C4.364 3 1.258 5.28 0 8.5c1.258 3.22 4.364 5.5 8 5.5s6.742-2.28 8-5.5C14.742 5.28 11.636 3 8 3zm0 9a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7zm0-5.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" />
                  </svg>
                </button>
              </div>
              {!isLogin && (
                <p className="text-[12px] text-[#696868] text-right mt-1">
                  Passwords must be at least 8 characters
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full h-[53px] mt-4 bg-[#201F24] hover:bg-[#3C3B40] text-white text-[14px] font-bold rounded-lg transition-colors cursor-pointer"
            >
              {isLogin ? "Login" : "Create Account"}
            </button>
          </form>

          <p className="mt-8 text-center text-[14px] text-[#696868]">
            {isLogin ? "Need to create an account? " : "Already have an account? "}
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="font-bold text-[#201F24] underline ml-1 cursor-pointer"
            >
              {isLogin ? "Sign Up" : "Login"}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}

export default Authentication;