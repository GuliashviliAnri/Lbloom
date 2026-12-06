"use client";

import {useEffect,useState} from "react";
import {Plus} from "lucide-react";
import {supabase} from "@/lib/supabase";

export default function AdminMaterialPicker({
  value,onChange
}:{
  value:string;
  onChange:(value:string)=>void;
}){
  const [options,setOptions]=useState<string[]>([]);
  const [adding,setAdding]=useState(false);
  const [name,setName]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");

  useEffect(()=>{
    const db=supabase;
    if(!db)return;
    let alive=true;

    async function load(){
      const {data,error}=await db!
        .from("furniture_materials")
        .select("name")
        .order("name");

      if(!alive)return;

      if(error){
        setError("მასალების სია ვერ ჩაიტვირთა.");
        return;
      }

      setOptions((data??[]).map(row=>row.name));
    }

    void load();

    return ()=>{alive=false};
  },[]);

  const choices=Array.from(new Set([
    ...options,...(value?[value]:[])
  ]));

  async function add(){
    const db=supabase;
    const material=name.trim()
      .replace(/[–—]/g,", ")
      .replace(/\s+/g," ");

    if(!db||!material||busy)return;

    setBusy(true);
    setError("");

    const {error}=await db
      .from("furniture_materials")
      .insert({name:material});

    if(error && error.code!=="23505"){
      setError("მასალის დამატება ვერ მოხერხდა.");
      setBusy(false);
      return;
    }

    setOptions(old=>Array.from(
      new Set([...old,material])
    ));

    onChange(material);
    setName("");
    setAdding(false);
    setBusy(false);
  }

  return <div className="admin-material-picker">
    <div className="admin-material-heading">
      <strong>მასალა</strong>
      <button type="button"
        className="admin-plain-button"
        onClick={()=>setAdding(!adding)}>
        <Plus size={16}/> დამატება
      </button>
    </div>

    <div className="admin-material-options">
      {choices.map(material=>
        <label key={material}>
          <input type="radio"
            name="furniture-material"
            checked={value===material}
            onChange={()=>onChange(material)}/>
          <span>{material}</span>
        </label>
      )}

      {value&&<button type="button"
        className="admin-plain-button"
        onClick={()=>onChange("")}>
        გასუფთავება
      </button>}
    </div>

    {adding&&<div className="admin-material-add">
      <input type="text"
        maxLength={120}
        value={name}
        placeholder="ახალი მასალის დასახელება"
        onChange={e=>setName(e.target.value)}/>
      <button type="button"
        className="button"
        disabled={busy||!name.trim()}
        onClick={()=>void add()}>
        {busy?"ინახება…":"მასალის დამატება"}
      </button>
    </div>}

    {error&&<p role="alert">{error}</p>}

    <p className="admin-field-hint">
      არჩეული მასალა გამოიყენება საიტის ფილტრაციაში.
    </p>
  </div>;
}
