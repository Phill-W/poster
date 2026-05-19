import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#eef5ff] px-6 text-center">
      <div>
        <p className="text-sm font-medium text-[#526681]">404</p>
        <h1 className="mt-2 text-3xl font-bold text-black">页面不存在</h1>
        <Link className="mt-6 inline-flex rounded-lg bg-[#1f7afe] px-5 py-3 text-white" to="/login">
          返回登录
        </Link>
      </div>
    </main>
  )
}

export default NotFoundPage
