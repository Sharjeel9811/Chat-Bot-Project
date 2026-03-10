import { SignIn, UserButton, useUser } from '@clerk/react';
import { useState } from 'react';
import ChatBot from './assets/ChatBot';


const App = () => {
  const { isSignedIn } = useUser();
  const [showSignIn, setShowSignIn] = useState(false);

  return (
    <div className=''>

      <nav className='flex justify-between items-center p-4 bg-gray-800 text-white'>
        <span className='font-bold '>IChatBot</span>
        {isSignedIn ? (
          <UserButton />
        ) : (
          <button onClick={() => setShowSignIn(true)} className='bg-purple-600 px-6 py-2 rounded-full cursor-pointer '>
            Login
          </button>
        )}
      </nav>

      {!isSignedIn && showSignIn && (
        <div className='flex items-center justify-center mt-10'>
          <div className='relative'>
            <button
              onClick={() => setShowSignIn(false)}
              className='absolute -top-3 -right-3 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold z-10 hover:bg-red-600 cursor-pointer text-xl'
            >
              ×
            </button>
            <SignIn />
          </div>
        </div>
      )}


    <ChatBot/>

    </div>
  )
}

export default App
