"use client";

import {useEffect,useState} from "react";
import {Plus,X} from "lucide-react";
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

  return <div className="admin-category-picker">
    <label>
      მასალა
      <select
        value={value}
        disabled={busy}
        onChange={e=>onChange(e.target.value)}>
        <option value="">აირჩიეთ მასალა</option>
        {choices.map(material=>
          <option key={material} value={material}>
            {material}
          </option>
        )}
      </select>
    </label>

    <button
      type="button"
      className="admin-plain-button"
      disabled={busy}
      onClick={()=>{setAdding(!adding);setError("")}}>
      {adding?<X size={16}/>:<Plus size={16}/>}
      {adding?"დახურვა":"მასალის დამატება"}
    </button>

    {adding&&<div className="admin-new-category">
      <label>
        მასალის დასახელება
        <input
          type="text"
          maxLength={120}
          value={name}
          placeholder="მაგალითად: რატანი"
          onChange={e=>setName(e.target.value)}
          onKeyDown={e=>{
            if(e.key==="Enter"){
              e.preventDefault();
              void add();
            }
          }}/>
      </label>

      <button
        type="button"
        className="button"
        disabled={busy||!name.trim()}
        onClick={()=>void add()}>
        {busy?"ემატება…":"დამატება და არჩევა"}
      </button>
    </div>}

    {error&&<p className="admin-field-hint" role="alert">
      {error}
    </p>}
  </div>;
}
