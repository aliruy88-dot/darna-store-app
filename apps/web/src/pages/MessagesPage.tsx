import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, MessageCircle, Send, UserRound } from 'lucide-react';
import { conversationsApi } from '@/lib/api';
import { Loader } from '@/components/ui';
import { formatDate, initials } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import type { Conversation } from '@/types';

export function MessagesPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const client = useQueryClient();
  const { user } = useAuth();
  const [message, setMessage] = useState('');
  const { data: conversations = [], isLoading } = useQuery({ queryKey: ['conversations'], queryFn: conversationsApi.list });
  const activeConversation = conversations.find((conversation) => conversation.id === id);
  const { data: messages = [], isLoading: messagesLoading } = useQuery({ queryKey: ['conversation-messages', id], queryFn: () => conversationsApi.messages(id || ''), enabled: Boolean(id) });
  const send = useMutation({
    mutationFn: (content: string) => conversationsApi.sendMessage(id || '', content),
    onSuccess: () => {
      setMessage('');
      client.invalidateQueries({ queryKey: ['conversation-messages', id] });
      client.invalidateQueries({ queryKey: ['conversations'] });
    },
  });
  useEffect(() => {
    if (!id && conversations.length) navigate(`/account/messages/${conversations[0].id}`, { replace: true });
  }, [conversations, id, navigate]);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const content = message.trim();
    if (content && id) send.mutate(content);
  };
  return (
    <div className="container-page py-12">
      <Link to="/account" className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-clay-700"><ArrowRight className="h-4 w-4" />العودة إلى الحساب</Link>
      <h1 className="font-display text-3xl font-bold">الرسائل</h1>
      <p className="mt-2 text-stone-500">تواصل مباشرة مع البائع حول المنتج.</p>
      <div className="card mt-8 grid min-h-[580px] overflow-hidden lg:grid-cols-[300px_1fr]">
        <aside className="border-b border-sand-200 lg:border-b-0 lg:border-l">
          <div className="border-b border-sand-100 p-4"><h2 className="font-display font-bold">المحادثات</h2></div>
          {isLoading ? <Loader label="جاري تحميل المحادثات..." /> : conversations.length ? (
            <div className="max-h-72 overflow-y-auto p-2 lg:max-h-[530px]">
              {conversations.map((conversation) => <ConversationItem key={conversation.id} conversation={conversation} active={conversation.id === id} />)}
            </div>
          ) : <div className="p-5"><p className="text-sm leading-7 text-stone-500">لا توجد محادثات. افتح أحد المنتجات وابدأ محادثة مع البائع.</p><Link to="/products" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-clay-700">تصفح المنتجات <ArrowRight className="h-4 w-4" /></Link></div>}
        </aside>
        <section className="flex min-h-[480px] flex-col bg-sand-50/50">
          {id ? (
            <>
              <div className="flex items-center gap-3 border-b border-sand-200 bg-white p-4 md:p-5">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-clay-100 text-xs font-bold text-clay-700">{initials(conversationName(activeConversation))}</span>
                <div className="min-w-0 flex-1"><h2 className="truncate font-bold">{conversationName(activeConversation)}</h2>{activeConversation?.productName && <p className="truncate text-xs text-stone-500">بخصوص: {activeConversation.productName}</p>}</div>
              </div>
              <div className="flex-1 space-y-4 overflow-y-auto p-4 md:p-6">
                {messagesLoading ? <Loader label="جاري تحميل الرسائل..." /> : messages.length ? messages.map((item) => {
                  const mine = item.senderId === user?.id || (typeof item.sender === 'string' ? false : item.sender?.id === user?.id);
                  return <div key={item.id} className={`flex ${mine ? 'justify-start' : 'justify-end'}`}><div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-7 shadow-sm md:max-w-[70%] ${mine ? 'rounded-tr-sm bg-clay-600 text-white' : 'rounded-tl-sm border border-sand-200 bg-white text-ink'}`}><p>{item.content || item.text || item.body || ''}</p><p className={`mt-1 text-[10px] ${mine ? 'text-clay-100' : 'text-stone-400'}`}>{item.senderName || (typeof item.sender === 'string' ? item.sender : item.sender?.name) || 'مستخدم'} · {formatDate(item.createdAt)}</p></div></div>;
                }) : <div className="grid h-full min-h-64 place-items-center"><div className="text-center"><MessageCircle className="mx-auto h-9 w-9 text-clay-300" /><p className="mt-3 text-sm text-stone-500">أرسل أول رسالة في هذه المحادثة.</p></div></div>}
              </div>
              <form onSubmit={submit} className="flex gap-2 border-t border-sand-200 bg-white p-3 md:p-4"><input value={message} onChange={(event) => setMessage(event.target.value)} className="field flex-1" placeholder="اكتب رسالتك..." maxLength={3000} /><button disabled={!message.trim() || send.isPending} className="btn-primary px-4" aria-label="إرسال"><Send className="h-5 w-5" /></button></form>
              {send.error && <p className="border-t border-red-100 bg-red-50 px-4 py-2 text-sm text-red-700">{send.error.message}</p>}
            </>
          ) : <div className="grid flex-1 place-items-center p-8 text-center"><div><UserRound className="mx-auto h-12 w-12 text-clay-300" /><p className="mt-4 font-bold">اختر محادثة</p><p className="mt-2 text-sm text-stone-500">اختر محادثة من القائمة لعرض الرسائل وإرسال رد.</p></div></div>}
        </section>
      </div>
    </div>
  );
}

function ConversationItem({ conversation, active }: { conversation: Conversation; active: boolean }) {
  return <Link to={`/account/messages/${conversation.id}`} className={`block rounded-2xl p-3 transition ${active ? 'bg-clay-50' : 'hover:bg-sand-50'}`}><div className="flex items-center gap-3"><span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-xs font-bold ${active ? 'bg-clay-600 text-white' : 'bg-sand-200 text-clay-700'}`}>{initials(conversationName(conversation))}</span><div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-2"><p className="truncate text-sm font-bold">{conversationName(conversation)}</p>{Boolean(conversation.unreadCount) && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-clay-600 px-1 text-[10px] font-bold text-white">{conversation.unreadCount}</span>}</div><p className="mt-1 truncate text-xs text-stone-500">{conversation.productName || (typeof conversation.lastMessage === 'string' ? conversation.lastMessage : conversation.lastMessage?.content) || 'محادثة جديدة'}</p></div></div></Link>;
}

function conversationName(conversation?: Conversation) {
  if (!conversation) return 'البائع';
  const seller = conversation.seller;
  return conversation.sellerName || (typeof seller === 'string' ? seller : seller?.name) || conversation.participantName || (typeof conversation.participant === 'string' ? conversation.participant : conversation.participant?.name) || 'البائع';
}
