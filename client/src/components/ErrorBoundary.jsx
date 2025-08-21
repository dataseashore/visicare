import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props){
    super(props);
    this.state = { hasError:false, error:null };
  }
  static getDerivedStateFromError(error){
    return { hasError:true, error };
  }
  componentDidCatch(error, info){
    console.error('React ErrorBoundary caught:', error, info);
  }
  render(){
    if(this.state.hasError){
      return (
        <div style={{padding:16, fontFamily:'system-ui, sans-serif'}}>
          <h2 style={{color:'#b00020'}}>Something went wrong</h2>
          <pre style={{whiteSpace:'pre-wrap', background:'#fff5f5', border:'1px solid #ffd6d6', padding:12, borderRadius:8}}>
            {String(this.state.error?.stack || this.state.error || 'Unknown error')}
          </pre>
          <p style={{fontSize:12, color:'#555'}}>See the browser console for details.</p>
        </div>
      );
    }
    return this.props.children;
  }
}
