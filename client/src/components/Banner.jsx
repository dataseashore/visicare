import React from 'react';
import './Banner.css';
import logo from '../assets/visicare-logo.png'; // use your renamed image

export default function Banner() {
  return (
    <div className="banner">
      <img src={logo} alt="Visicare Logo" className="banner-logo" />
      
      <div className="banner-center">
        <div className="banner-title">VISICARE EYE CENTRE</div>
        <div className="banner-address">
          Opp. Radha Swami Dera, Adda Muradpura, Fatehgarh Churian Road<br />
          <strong>AMRITSAR</strong>
        </div>
      </div>

      <div className="banner-doctors">
        <div><strong>Dr. Rashim Mannan</strong><br />MBBS, MD (AIIMS)<br />DMC: 27209, PMC: 52754</div>
        <div><strong>Dr. Archna Mannan</strong><br />MBBS, MD (AIIMS)<br />MCI: 5336</div>
      </div>
    </div>
  );
}
