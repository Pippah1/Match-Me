import { useSearchParams } from 'react-router-dom';

const ChatPage = () => {
  const [params] = useSearchParams();
  const user = params.get('user');
  return (
    <div>
      <h2>Chat with user {user}</h2>
      <p>Chat functionality coming soon.</p>
    </div>
  );
};

export default ChatPage;