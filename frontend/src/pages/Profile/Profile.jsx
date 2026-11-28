import './style.scss';
import {useContext} from 'react';
import {AuthContext} from '../../context/AuthContext';
import {AvatarUpload} from '../../components/AvatarUpload/AvatarUpload';

export const Profile = () => {
    const {userData} = useContext(AuthContext);

    return (
        <section className='profile-page'>
            <h2 className='profile-page__title'>Профиль</h2>
            <div className='profile-page__card'>
                <AvatarUpload size={96}/>
                <p className='profile-page__name'>{userData?.name}</p>
                <p className='profile-page__hint'>Нажмите на аватар, чтобы сменить его</p>
            </div>
        </section>
    );
};
