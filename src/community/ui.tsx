import { useEffect,useRef,type ReactNode } from 'react'
import { X,Inbox } from 'lucide-react'
import { initials } from './types'
export function Avatar({name,size='normal'}:{name:string;size?:'normal'|'large'|'small'}){let hash=0;for(const c of name)hash+=c.charCodeAt(0);return <span className={'kc-avatar '+size+' tone-'+hash%4} aria-hidden="true">{initials(name)}</span>}
export function Empty({title,description}:{title:string;description:string}){return <div className="kc-empty"><Inbox size={30} strokeWidth={1.4}/><h3>{title}</h3><p>{description}</p></div>}
export function Modal({title,children,close}:{title:string;children:ReactNode;close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const el=ref.current;el?.showModal();return()=>el?.close()},[])
 return <dialog ref={ref} className="kc-dialog" aria-label={title} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===ref.current)close()}}><div className="kc-dialog-head"><h2>{title}</h2><button className="kc-icon" aria-label="Close dialog" onClick={close}><X size={21}/></button></div>{children}</dialog>
}
