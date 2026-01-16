import React, { useState } from 'react';

interface SignupProps {
    role: 'USER' | 'GUARDIAN';
    onSignupSuccess: () => void;
    onBack?: () => void;
}

const Signup: React.FC<SignupProps> = ({ role, onSignupSuccess, onBack }) => {
    const [step, setStep] = useState(1);

    // Form Data
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    const [isVerificationSent, setIsVerificationSent] = useState(false);
    const [age, setAge] = useState('');
    const [region, setRegion] = useState('');
    const [wardPhone, setWardPhone] = useState(''); // For Guardian to invite
    // Agreement State
    const [ageAgreed, setAgeAgreed] = useState(false);
    const [privacyAgreed, setPrivacyAgreed] = useState(false);
    const [termsAgreed, setTermsAgreed] = useState(false);

    const allAgreed = ageAgreed && privacyAgreed && termsAgreed;

    const handleAllAgree = () => {
        const newState = !allAgreed;
        setAgeAgreed(newState);
        setPrivacyAgreed(newState);
        setTermsAgreed(newState);
    };

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Handlers
    const handlePhoneStart = () => {
        setStep(2);
    };

    const handleBack = () => {
        if (step > 1) {
            setStep(step - 1);
        } else if (onBack) {
            onBack();
        }
    };

    const handleUserSignup = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    phone_number: phone,
                    nickname: name,
                    role,
                    email: `${phone}@example.com`,
                    password: 'dummy_password', // In real app, proper auth
                    age: parseInt(age) || 0,
                    region
                }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Signup failed');
            }
            setStep(3); // Go to Invite Guardian step
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    const handleGuardianSignup = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    phone_number: phone,
                    nickname: name,
                    role,
                    email: `${phone}@example.com`,
                    password: 'dummy_password'
                }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Signup failed');
            }
            // Logic to send invite link to wardPhone would go here
            console.log(`Sending invite to ${wardPhone}`);
            setStep(3); // Completion
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    // Shared Back Button
    const BackButton = () => (
        <button
            type="button"
            onClick={handleBack}
            style={{
                position: 'absolute', top: '1rem', left: '1rem', background: 'none', border: 'none',
                fontSize: '1.5rem', cursor: 'pointer', padding: '0.5rem', zIndex: 2000, color: 'black'
            }}
        >
            ←
        </button>
    );

    // --- Renders ---

    // Step 1: Phone Auth / Entry (Simplified for V2)
    const renderStep1 = () => (
        <div className="ios-container">
            <BackButton />
            <div style={{ marginTop: '3rem', textAlign: 'center' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>휴대폰 번호 인증</h2>
                <p className="text-secondary">안전한 서비스 이용을 위해 인증해주세요</p>
            </div>
            <div className="ios-card" style={{ padding: '1.5rem', marginTop: '2rem' }}>
                <input
                    className="ios-input"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="010-0000-0000"
                    type="tel"
                    disabled={isVerificationSent}
                />
                {isVerificationSent && (
                    <input
                        className="ios-input"
                        style={{ marginTop: '0.5rem' }}
                        value={verificationCode}
                        onChange={e => setVerificationCode(e.target.value)}
                        placeholder="인증번호 6자리 입력"
                        type="number"
                    />
                )}
            </div>

            {!isVerificationSent ? (
                <button
                    className="ios-button"
                    style={{ marginTop: 'auto' }}
                    disabled={!phone}
                    onClick={() => setIsVerificationSent(true)}
                >
                    인증번호 발송
                </button>
            ) : (
                <button
                    className="ios-button"
                    style={{ marginTop: 'auto' }}
                    disabled={!verificationCode}
                    onClick={handlePhoneStart}
                >
                    인증하기
                </button>
            )}
        </div>
    );

    // Step 2: User Details
    const renderStep2User = () => (
        <div className="ios-container">
            <BackButton />
            <h2 className="ios-section-title text-center" style={{ marginTop: '2rem' }}>정보 입력</h2>

            <div className="ios-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                    <label className="text-secondary text-bold mb-1" style={{ display: 'block' }}>이름</label>
                    <input className="ios-input" value={name} onChange={e => setName(e.target.value)} placeholder="이름을 입력하세요" />
                </div>
                <div>
                    <label className="text-secondary text-bold mb-1" style={{ display: 'block' }}>나이</label>
                    <input className="ios-input" value={age} onChange={e => setAge(e.target.value)} placeholder="나이 입력" type="number" />
                </div>
                <div>
                    <label className="text-secondary text-bold mb-1" style={{ display: 'block' }}>사는 지역 (구)</label>
                    <input className="ios-input" value={region} onChange={e => setRegion(e.target.value)} placeholder="예: 강남구, 마포구" />
                </div>
                <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', paddingBottom: '1rem', borderBottom: '1px solid #E5E5EA' }}>
                        <input
                            type="checkbox"
                            checked={allAgreed}
                            onChange={handleAllAgree}
                            style={{ width: '22px', height: '22px', accentColor: '#007AFF' }}
                        />
                        <span style={{ fontWeight: 'bold', fontSize: '1rem' }}>모두 동의</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <input
                            type="checkbox"
                            checked={ageAgreed}
                            onChange={() => setAgeAgreed(!ageAgreed)}
                            style={{ width: '20px', height: '20px', accentColor: '#007AFF', flexShrink: 0 }}
                        />
                        <span style={{ fontSize: '0.85rem', letterSpacing: '-0.5px' }}>[필수] 만 14세 이상입니다</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <input
                                type="checkbox"
                                checked={privacyAgreed}
                                onChange={() => setPrivacyAgreed(!privacyAgreed)}
                                style={{ width: '20px', height: '20px', accentColor: '#007AFF', flexShrink: 0 }}
                            />
                            <span style={{ fontSize: '0.85rem', letterSpacing: '-0.5px', whiteSpace: 'nowrap' }}>[필수] 개인정보 수집 및 이용 동의</span>
                        </div>
                        <button style={{ border: 'none', background: 'none', color: '#34C759', fontSize: '0.85rem', textDecoration: 'underline', padding: 0, flexShrink: 0 }}>보기</button>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <input
                                type="checkbox"
                                checked={termsAgreed}
                                onChange={() => setTermsAgreed(!termsAgreed)}
                                style={{ width: '20px', height: '20px', accentColor: '#007AFF', flexShrink: 0 }}
                            />
                            <span style={{ fontSize: '0.85rem', letterSpacing: '-0.5px', whiteSpace: 'nowrap' }}>[필수] 이용약관 동의</span>
                        </div>
                        <button style={{ border: 'none', background: 'none', color: '#34C759', fontSize: '0.85rem', textDecoration: 'underline', padding: 0, flexShrink: 0 }}>보기</button>
                    </div>
                </div>
            </div>

            <button
                className="ios-button"
                style={{ marginTop: '2rem' }}
                disabled={!name || !age || !region || !allAgreed || loading}
                onClick={handleUserSignup}
            >
                {loading ? '처리중...' : '다음'}
            </button>
            {error && <p style={{ color: 'red', textAlign: 'center', marginTop: '1rem' }}>{error}</p>}
        </div>
    );

    // Step 3: User Invite Guardian
    const renderStep3User = () => (
        <div className="ios-container">
            <h2 className="ios-section-title text-center" style={{ marginTop: '2rem' }}>보호자 초대</h2>
            <div className="ios-card" style={{ padding: '2rem', textAlign: 'center' }}>
                <p style={{ marginBottom: '2rem', fontSize: '1.1rem' }}>나를 지켜볼 사람을 초대할까요?</p>
                <button className="ios-button" style={{ marginBottom: '1rem' }}>카카오톡으로 초대하기</button>
                <button
                    className="ios-button"
                    style={{ backgroundColor: 'white', color: '#007AFF', border: '1px solid #007AFF' }}
                    onClick={onSignupSuccess}
                >
                    나중에 하기
                </button>
            </div>
        </div>
    );

    // Step 2: Guardian Details & Invite
    const renderStep2Guardian = () => (
        <div className="ios-container">
            <BackButton />
            <h2 className="ios-section-title text-center" style={{ marginTop: '2rem' }}>정보 확인</h2>
            <div className="ios-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                    <label className="text-secondary text-bold mb-1" style={{ display: 'block' }}>이름</label>
                    <input className="ios-input" value={name} onChange={e => setName(e.target.value)} placeholder="이름을 입력하세요" />
                </div>
                <div>
                    <label className="text-secondary text-bold mb-1" style={{ display: 'block' }}>누구를 걱정하시나요?</label>
                    <input
                        className="ios-input"
                        value={wardPhone}
                        onChange={e => setWardPhone(e.target.value)}
                        placeholder="대상의 휴대폰 번호 입력"
                        type="tel"
                    />
                    <p style={{ fontSize: '0.8rem', color: '#8E8E93', marginTop: '0.5rem' }}>입력하신 번호로 초대 링크가 발송됩니다.</p>
                </div>
            </div>

            <button
                className="ios-button"
                style={{ marginTop: '2rem' }}
                disabled={!name || !wardPhone || loading}
                onClick={handleGuardianSignup}
            >
                {loading ? '처리중...' : '초대 링크 발송 및 가입'}
            </button>
            {error && <p style={{ color: 'red', textAlign: 'center', marginTop: '1rem' }}>{error}</p>}
        </div>
    );

    // Step 3: Guardian Completion
    const renderStep3Guardian = () => (
        <div className="ios-container" style={{ justifyContent: 'center', alignItems: 'center' }}>
            <div style={{
                width: '80px', height: '80px', borderRadius: '50%', backgroundColor: '#34C759',
                display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '2rem'
            }}>
                <span style={{ color: 'white', fontSize: '3rem' }}>✓</span>
            </div>
            <h2 style={{ fontSize: '1.8rem', textAlign: 'center' }}>초대 링크를<br />보냈습니다</h2>
            <p className="text-secondary" style={{ marginTop: '1rem', textAlign: 'center' }}>상대방이 수락하면<br />타임라인을 볼 수 있어요.</p>
            <button className="ios-button" onClick={onSignupSuccess} style={{ marginTop: '3rem' }}>확인</button>
        </div>
    );

    return (
        <section style={{ height: '100%', position: 'relative' }}>
            {step === 1 && renderStep1()}
            {role === 'USER' && step === 2 && renderStep2User()}
            {role === 'USER' && step === 3 && renderStep3User()}
            {role === 'GUARDIAN' && step === 2 && renderStep2Guardian()}
            {role === 'GUARDIAN' && step === 3 && renderStep3Guardian()}
        </section>
    );
};

export default Signup;
