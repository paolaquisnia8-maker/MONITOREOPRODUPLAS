import React from 'react';
import styled from 'styled-components';

interface ParameterCardProps {
  titulo: string;
  valor: number;
  unidad: string;
  colorFondo: string;
  formato?: (value: number) => string;
  onCardClick?: () => void;
  renderMiniChart?: () => React.ReactNode;
}

const CardContainer = styled.div<{ colorFondo: string }>`
  background-color: #6c757d // ← gris medio (igual al de corriente)
  border: 1px solid #5c636a;
  border-radius: 12px;
  padding: 1.2rem;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  cursor: ${props => props.onClick ? 'pointer' : 'default'};
  position: relative;
  overflow: hidden;

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 8px 12px rgba(0, 0, 0, 0.3);
  }
`;

const Title = styled.h3`
  color: #00000;
  margin: 0 0 0.5rem 0;
  font-size: 0.9rem;
  text-transform: uppercase;

  @media (min-width: 768px) {
    font-size: 1rem;
  }
`;

const ValueContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Value = styled.div`
  color: #00000;
  font-size: 1.8rem;
  font-weight: bold;

  @media (min-width: 768px) {
    font-size: 2rem;
  }
`;

const Unit = styled.span`
  color: #00000;
  font-size: 0.8rem;
  position: relative;
  top: -0.5rem;
  margin-left: 0.3rem;
`;

const TrendContainer = styled.div`
  height: 40px;
  margin-top: 0.5rem;
`;

const ParameterCard: React.FC<ParameterCardProps> = ({ 
  titulo, 
  valor, 
  unidad,
  colorFondo,
  formato = (v) => v.toFixed(2),
  onCardClick,
  renderMiniChart
}) => {
  return (
    <CardContainer 
      colorFondo={colorFondo} 
      onClick={onCardClick}
      style={{ cursor: onCardClick ? 'pointer' : 'default' }}
    >
      <Title>{titulo}</Title>
      
      <ValueContainer>
        <Value>
          {formato(valor)}
          <Unit>{unidad}</Unit>
        </Value>
      </ValueContainer>
      
      {renderMiniChart && <TrendContainer>{renderMiniChart()}</TrendContainer>}
    </CardContainer>
  );
};

export default ParameterCard;