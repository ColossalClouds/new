import { useState } from 'react';

export default function Counter() {

    // useState Hook for count
    const [count, setCount]  = useState(0);

    return(
        <div className="counter">
           <h3>Like: {count}</h3>
            <div style={{display: 'flex', gap: '0.5rem' }}>
                <button onClick={ () => setCount(count + 1) }>👍Like</button>
                <button onClick={ () => setCount( count>0 ? count-1 : 0) }> 👎Unlike</button>
            </div>
        </div>
    );
}
