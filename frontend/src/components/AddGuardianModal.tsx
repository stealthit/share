import React, { useState } from 'react';

interface AddGuardianModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAdd: (name: string, phone: string, relation: string) => void;
}

const AddGuardianModal: React.FC<AddGuardianModalProps> = ({ isOpen, onClose, onAdd }) => {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [relation, setRelation] = useState('');

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onAdd(name, phone, relation);
        onClose();
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 2000
        }}>
            <div className="ios-card" style={{ width: '300px', padding: '1.5rem' }}>
                <h3 style={{ marginTop: 0, alignSelf: 'start' }}>보호자 초대</h3>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <input
                        className="ios-input"
                        placeholder="이름"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        required
                    />
                    <input
                        className="ios-input"
                        placeholder="전화번호"
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        required
                    />
                    <input
                        className="ios-input"
                        placeholder="관계 (예: 엄마)"
                        value={relation}
                        onChange={e => setRelation(e.target.value)}
                        required
                    />
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                        <button type="button" onClick={onClose} className="ios-button" style={{ backgroundColor: '#E5E5EA', color: 'black' }}>취소</button>
                        <button type="submit" className="ios-button">초대</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddGuardianModal;
