import React from 'react';

const QuizLayout = ({ children, sidebar, toggleSidebar, isSidebarActive }) => {
  return (
    <div className="flex min-h-screen relative">
      {/* Sidebar */}
      <aside className={`w-[280px] bg-white border-r border-gray-200 p-4 h-screen overflow-y-auto fixed transition-all duration-300 ease-in-out z-10 ${isSidebarActive ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        {sidebar}
      </aside>
      
      {/* Mobile toggle button */}
      <button 
        className="fixed top-4 left-4 z-20 bg-[#4361ee] text-white border-none rounded p-2 cursor-pointer lg:hidden"
        onClick={toggleSidebar}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="3" y1="12" x2="21" y2="12"></line>
          <line x1="3" y1="6" x2="21" y2="6"></line>
          <line x1="3" y1="18" x2="21" y2="18"></line>
        </svg>
      </button>
      
      {/* Main Content */}
      <main className="flex-1 p-6 lg:ml-[280px] transition-all duration-300 ease-in-out">
        {children}
      </main>
    </div>
  );
};

export default QuizLayout;