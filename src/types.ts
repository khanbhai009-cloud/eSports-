export interface UserProfile {
  email: string;
  username: string;
  fcmToken?: string;
  walletBalance: number;
  referralCode?: string;
  banned?: boolean;
}

export interface Tournament {
  id: string;
  gameName: string;
  gameLogo?: string;
  type?: string;
  entryFee: number;
  prizePool?: string;
  maxPlayers: number;
  joinedCount: number;
  status: 'upcoming' | 'playing' | 'ended';
  bannerUrl?: string;
  unlockTimestamp?: number;
  roomId?: string;
  roomPassword?: string;
  firstPlace?: string;
  secondPlace?: string;
  thirdPlace?: string;
  matchStartTime?: number;
}

export interface MatchPlayer {
  id: string;
  userId: string;
  username: string;
  gameUid: string;
  avatarUrl?: string;
}

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  type: 'deposit' | 'withdraw' | 'fee' | 'prize';
  timestamp: number;
  upiId?: string;
  status?: 'pending' | 'approved' | 'rejected' | 'completed';
}

export interface Branding {
  logoUrl: string;
  announcement?: string;
  appName?: string;
  bannerUrl?: string;
}
