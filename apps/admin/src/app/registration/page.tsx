'use client';

import AppLayout from '@/layouts/AppLayout';
import { color } from '@maru/design-system';
import { Text } from '@maru/ui';
import { flex } from '@maru/utils';
import styled from '@emotion/styled';

const RegistrationPage = () => {
  return (
    <AppLayout>
      <StyledRegistartionPage>
        <Text fontType="H1">입학 등록원 관리</Text>
        <Text fontType="p2" color={color.gray600}>
          입학 등록원은 온라인으로 제출받지 않습니다. 수기 작성한 원본을 신입생 예비
          소집일에 제출받습니다.
        </Text>
      </StyledRegistartionPage>
    </AppLayout>
  );
};

export default RegistrationPage;

const StyledRegistartionPage = styled.div`
  position: relative;
  ${flex({ flexDirection: 'column' })}
  gap: 40px;
  width: 100%;
  min-height: 100vh;
  padding: 64px 60px 0 60px;
`;
