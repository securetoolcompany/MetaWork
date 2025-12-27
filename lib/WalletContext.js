'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { PeraWalletConnect } from '@perawallet/connect';

const WalletContext = createContext(undefined);

export function WalletProvider({ children }) {
  const [peraWallet, setPeraWallet] = useState(null);
  const [accountAddress, setAccountAddress] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);

  // Initialize Pera Wallet on mount (client-side only)
  useEffect(() => {
    const wallet = new PeraWalletConnect({
      chainId: parseInt(process.env.NEXT_PUBLIC_ALGORAND_CHAIN_ID || '416002'),
      shouldShowSignTxnToast: true,
    });
    setPeraWallet(wallet);

    // Try to reconnect existing session
    wallet.reconnectSession().then(accounts => {
      if (accounts.length > 0) {
        setAccountAddress(accounts[0]);
        console.log('Reconnected to existing session:', accounts[0]);
      }
    }).catch(err => {
      console.log('No existing session to reconnect:', err.message);
    });

    return () => {
      wallet.disconnect().catch(() => {});
    };
  }, []);

  const connect = useCallback(async () => {
    if (!peraWallet) {
      setError('Wallet not initialized');
      return null;
    }

    setIsConnecting(true);
    setError(null);

    try {
      console.log('Initiating Pera Wallet connection...');
      const accounts = await peraWallet.connect();
      
      if (accounts.length > 0) {
        setAccountAddress(accounts[0]);
        console.log('Connected to Pera Wallet:', accounts[0]);
        console.log('Connector status:', !!peraWallet.connector);
        
        // Set up disconnect listener
        peraWallet.connector?.on('disconnect', () => {
          console.log('Wallet disconnected');
          setAccountAddress(null);
        });
        
        return accounts[0];
      }
      return null;
    } catch (err) {
      if (err?.data?.type !== 'CONNECT_MODAL_CLOSED') {
        setError('Failed to connect wallet');
        console.error('Wallet connection error:', err);
      }
      return null;
    } finally {
      setIsConnecting(false);
    }
  }, [peraWallet]);

  const disconnect = useCallback(async () => {
    if (peraWallet) {
      try {
        await peraWallet.disconnect();
      } catch (err) {
        console.error('Disconnect error:', err);
      }
    }
    setAccountAddress(null);
  }, [peraWallet]);

  const signData = useCallback(async (data, message) => {
    if (!peraWallet || !accountAddress) {
      throw new Error('Wallet not connected');
    }

    try {
      const signatures = await peraWallet.signData(
        [{ data, message }],
        accountAddress
      );
      return signatures[0];
    } catch (err) {
      console.error('Sign data error:', err);
      throw err;
    }
  }, [peraWallet, accountAddress]);

  const signTransaction = useCallback(async (txnGroups) => {
    if (!peraWallet || !accountAddress) {
      throw new Error('Wallet not connected');
    }

    try {
      // Pera Wallet expects an array of transaction groups
      // Each group is an array of transactions with txn property
      const signedTxns = await peraWallet.signTransaction([txnGroups]);
      return signedTxns;
    } catch (err) {
      console.error('Sign transaction error:', err);
      throw err;
    }
  }, [peraWallet, accountAddress]);

  // Sign a single transaction (convenience method)
  const signSingleTransaction = useCallback(async (txnBytes) => {
    if (!peraWallet || !accountAddress) {
      throw new Error('Wallet not connected');
    }

    try {
      // Format for Pera: array of transaction groups, each group is array of txn objects
      const signedTxns = await peraWallet.signTransaction([[{ txn: txnBytes }]]);
      // Return the first signed transaction
      return signedTxns[0];
    } catch (err) {
      console.error('Sign single transaction error:', err);
      throw err;
    }
  }, [peraWallet, accountAddress]);

  // Sign multiple transactions as an atomic group
  // txnBytesArray should be array of Uint8Array encoded transactions
  const signTransactionGroup = useCallback(async (txnBytesArray) => {
    if (!peraWallet) {
      throw new Error('Wallet not initialized');
    }
    
    if (!accountAddress) {
      throw new Error('Wallet not connected - please connect first');
    }

    try {
      console.log('=== signTransactionGroup Debug ===');
      console.log('Number of transactions:', txnBytesArray.length);
      console.log('Wallet connected:', !!peraWallet);
      console.log('Account:', accountAddress);
      
      // Ensure we have an active session - try to reconnect if needed
      try {
        const accounts = await peraWallet.reconnectSession();
        console.log('Reconnected accounts:', accounts);
        if (accounts.length === 0) {
          throw new Error('No active wallet session - please reconnect');
        }
      } catch (reconnectErr) {
        console.log('Reconnect attempt:', reconnectErr.message);
        // Continue anyway, the session might still be valid
      }
      
      // Import algosdk dynamically to decode transactions
      const algosdk = await import('algosdk');
      
      // Decode the msgpack-encoded transactions back to transaction objects
      // Pera Wallet's signTransaction expects [[{txn: TransactionObject}]]
      const txnObjectsForPera = txnBytesArray.map((txnBytes, index) => {
        console.log(`Processing transaction ${index}, length: ${txnBytes?.length}`);
        
        // Ensure it's a proper Uint8Array
        let properUint8Array;
        if (txnBytes instanceof Uint8Array) {
          properUint8Array = txnBytes;
        } else if (txnBytes && typeof txnBytes === 'object') {
          properUint8Array = new Uint8Array(txnBytes);
        } else {
          throw new Error(`Transaction ${index} is not a valid Uint8Array`);
        }
        
        // Decode the msgpack bytes back into a transaction object
        const txnObj = algosdk.decodeUnsignedTransaction(properUint8Array);
        
        console.log(`Transaction ${index} decoded successfully, type: ${txnObj.type}`);
        
        // Pera Wallet expects { txn: TransactionObject }
        return { txn: txnObj };
      });
      
      console.log('Calling peraWallet.signTransaction with', txnObjectsForPera.length, 'transactions');
      
      // Pera expects [[{txn: TransactionObject}, {txn: TransactionObject}]] for atomic groups
      // The outer array is for multiple groups, inner array is the atomic group
      const signedTxns = await peraWallet.signTransaction([txnObjectsForPera]);
      
      console.log('Signed transactions received:', signedTxns?.length);
      
      // Return array of signed transaction bytes
      return signedTxns;
    } catch (err) {
      console.error('Sign transaction group error:', err);
      console.error('Error message:', err.message);
      console.error('Error data:', err.data);
      
      // More specific error messages
      if (err.message?.includes('sendCustomRequest') || err.message?.includes('connector')) {
        throw new Error('Wallet session expired - please disconnect and reconnect your wallet');
      }
      
      throw err;
    }
  }, [peraWallet, accountAddress]);

  const value = {
    peraWallet,
    accountAddress,
    isConnected: !!accountAddress,
    isConnecting,
    error,
    connect,
    disconnect,
    signData,
    signTransaction,
    signSingleTransaction,
    signTransactionGroup,
    setAccountAddress
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within WalletProvider');
  }
  return context;
}
