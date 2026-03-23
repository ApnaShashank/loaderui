import React from 'react';

interface LoaderProps {
  loader: {
    id: string;
    name: string;
    category: string;
    html: string;
    css: string;
  };
}

const Loader: React.FC<LoaderProps> = ({ loader }) => {
  // Convert className to class for dangerouslySetInnerHTML
  const htmlWithClass = loader.html.replace(/className=/g, 'class=');
  
  return (
    <>
      <style>{loader.css}</style>
      <div dangerouslySetInnerHTML={{ __html: htmlWithClass }} />
    </>
  );
};

export default Loader;