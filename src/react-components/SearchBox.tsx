import * as React from 'react';

interface Props {
  onChange: (value: string) => void
}

export function SearchBox(props: Props) {
    return (
        <div className="search-box-container" style={{ display: "flex", alignItems: "center" }}>
            <input 
                type="text" 
                placeholder="Search projects..." 
                onChange={(e) => props.onChange(e.target.value)}
                style={{
                    padding: "10px 15px",    // <--- Esto le da la altura y anchura correcta
                    borderRadius: "6px",     // <--- Bordes suaves
                    border: "1px solid #404040", 
                    backgroundColor: "transparent",
                    color: "white",
                    width: "100%"
                }}
            />
        </div>
    )
}