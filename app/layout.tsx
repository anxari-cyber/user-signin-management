import type {Metadata,Viewport} from 'next';import './globals.css';
export const metadata:Metadata={title:'Northstar Institute | Learning management',description:'Courses, teachers and class schedules in one learning workspace.'};export const viewport:Viewport={width:'device-width',initialScale:1,themeColor:'#059B8A'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
