import React from 'react'

const AuthLayout = ({children}) => {
  return (
    <main className='h-screen flex flex-col items-center justify-center'>
      {children}
    </main>
  )
}

export default AuthLayout
