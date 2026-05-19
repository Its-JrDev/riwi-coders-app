export const formLogin = `<form id="form_login" class="border-2 w-md p-4 grid grid-cols-1 gap-4">
        <div class="flex flex-col">
          <label class="capitalize font-semibold" for="">email</label>
          <input
            type="text"
            name="email"
            placeholder="type your email"
            class="h-10 pl-4 border-2 border-slate-900"
          />
        </div>
        <div class="flex flex-col">
          <label class="capitalize font-semibold" for="">password</label>
          <input
            type="text"
            name="password"
            placeholder="type your password"
            class="h-10 pl-4 border-2 border-slate-900"
          />
        </div>
        <button
          class="h-10 bg-slate-900 text-white uppercase hover:bg-slate-800 transition-colors cursor-pointer"
        >
          login
        </button>
      </form>`