import {Menu , Bell , ChevronDown} from "lucide-react"
function Header() {
  return (
    <div>
        {/* HEADER NAVBAR */}
        <header className="flex items-center justify-between px-8 py-4 bg-white border-b border-slate-100">
          <div className="flex items-center gap-4">
            <button className="text-slate-600 hover:text-slate-900 transition-colors">
              <Menu size={24} />
            </button>
          </div>
          <div className="flex items-center gap-6">
            <div className="relative cursor-pointer">
              <Bell size={22} className="text-slate-600" />
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                3
              </span>
            </div>
            <div className="flex items-center gap-3 cursor-pointer group">
              <img 
                src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80" 
                alt="Admin Profile" 
                className="w-9 h-9 rounded-full object-cover"
              />
              <span className="text-sm font-semibold text-slate-700 group-hover:text-slate-900">Admin</span>
              <ChevronDown size={16} className="text-slate-400" />
            </div>
          </div>
        </header>
    </div>
  )
}

export default Header
