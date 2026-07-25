import { useCallback, useEffect, useMemo, useState } from 'react';
import { getDriversRequest, getProfileRequest } from '../api/auth';
import { RealtimeStatus } from '../components/feedback/RealtimeStatus';
import { RealtimeToast } from '../components/feedback/RealtimeToast';
import {
  createShipmentRequest,
  getShipmentsRequest,
  updateShipmentStatusRequest,
} from '../api/shipment';
import { useAuth } from '../hooks/useAuth';
import { useShipmentRealtime } from '../hooks/useShipmentRealtime';
import { getErrorMessage } from '../utils/getErrorMessage';
import { validateFormData } from '../utils/validateFormData';
import { createShipmentSchema } from '../validations/shipmentValidation';

const INITIAL_FORM_VALUES = {
  assignedDriver: '',
  deliveryAddress: '',
  pickupAddress: '',
  shipmentNumber: '',
};

const INITIAL_PROFILE_STATE = {
  data: null,
  error: '',
  isLoading: true,
  message: '',
};

const buildShipmentPayload = (values) => {
  const payload = {
    deliveryAddress: values.deliveryAddress,
    pickupAddress: values.pickupAddress,
    shipmentNumber: values.shipmentNumber,
  };

  if (values.assignedDriver) {
    payload.assignedDriver = values.assignedDriver;
  }

  return payload;
};

const getUserLabel = (userValue) => {
  if (!userValue) {
    return 'Unassigned';
  }

  if (typeof userValue === 'string') {
    return userValue;
  }

  return userValue.username || userValue.email || userValue.id;
};

function DeliveryAction({ isAdmin, onDeliver, shipment, updatingShipmentId }) {
  const handleDeliver = useCallback(() => {
    onDeliver(shipment._id);
  }, [onDeliver, shipment._id]);

  if (isAdmin || shipment.status === 'Delivered') {
    return null;
  }

  return (
    <button
      className="button button-ghost table-action"
      disabled={updatingShipmentId === shipment._id}
      onClick={handleDeliver}
      type="button"
    >
      {updatingShipmentId === shipment._id ? 'Updating...' : 'Mark as Delivered'}
    </button>
  );
}

export function Dashboard() {
  const { user } = useAuth();
  const [drivers, setDrivers] = useState([]);
  const [formValues, setFormValues] = useState(INITIAL_FORM_VALUES);
  const [profileState, setProfileState] = useState(INITIAL_PROFILE_STATE);
  const [shipments, setShipments] = useState([]);
  const [shipmentError, setShipmentError] = useState('');
  const [shipmentMessage, setShipmentMessage] = useState('');
  const [shipmentsLoading, setShipmentsLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [updatingShipmentId, setUpdatingShipmentId] = useState('');
  const {
    clearNotification,
    connectionError,
    isConnected,
    notification,
  } = useShipmentRealtime(setShipments);

  const stats = useMemo(() => ([
    { label: 'Visible shipments', value: shipments.length },
    { label: 'Pending', value: shipments.filter((shipment) => shipment.status === 'Pending').length },
    { label: 'Delivered', value: shipments.filter((shipment) => shipment.status === 'Delivered').length },
  ]), [shipments]);

  const isAdmin = user?.role === 'admin';

  const loadShipments = useCallback(async () => {
    setShipmentsLoading(true);
    setShipmentError('');

    try {
      const { data } = await getShipmentsRequest();
      setShipments(data.shipments || []);
    } catch (error) {
      setShipmentError(getErrorMessage(error));
    } finally {
      setShipmentsLoading(false);
    }
  }, []);

  useEffect(() => {
    const loadProtectedProfile = async () => {
      try {
        const { data } = await getProfileRequest();

        setProfileState({
          data: data.secretUserData,
          error: '',
          isLoading: false,
          message: data.message,
        });
      } catch (error) {
        setProfileState({
          data: null,
          error: getErrorMessage(error),
          isLoading: false,
          message: '',
        });
      }
    };

    loadProtectedProfile();
  }, []);

  useEffect(() => {
    let isMounted = true;

    getShipmentsRequest()
      .then(({ data }) => {
        if (isMounted) {
          setShipments(data.shipments || []);
        }
      })
      .catch((error) => {
        if (isMounted) {
          setShipmentError(getErrorMessage(error));
        }
      })
      .finally(() => {
        if (isMounted) {
          setShipmentsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isAdmin) {
      return undefined;
    }

    let isMounted = true;

    getDriversRequest()
      .then(({ data }) => {
        if (isMounted) {
          setDrivers(data.drivers || []);
        }
      })
      .catch((error) => {
        if (isMounted) {
          setShipmentError(getErrorMessage(error));
        }
      });

    return () => {
      isMounted = false;
    };
  }, [isAdmin]);

  const handleFormChange = useCallback((event) => {
    const { name, value } = event.target;

    setFormValues((currentValues) => ({
      ...currentValues,
      [name]: value,
    }));
  }, []);

  const handleCreateShipment = useCallback(async (event) => {
    event.preventDefault();

    if (!isAdmin) {
      return;
    }

    setShipmentError('');
    setShipmentMessage('');

    const validation = validateFormData(
      createShipmentSchema,
      buildShipmentPayload(formValues),
    );
    if (validation.error) {
      setShipmentError(validation.error);
      return;
    }

    setSubmitting(true);

    try {
      await createShipmentRequest(validation.data);
      setFormValues(INITIAL_FORM_VALUES);
      setShipmentMessage('Shipment created successfully.');
      await loadShipments();
    } catch (error) {
      setShipmentError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }, [formValues, isAdmin, loadShipments]);

  const handleMarkDelivered = useCallback(async (shipmentId) => {
    setUpdatingShipmentId(shipmentId);
    setShipmentError('');
    setShipmentMessage('');

    try {
      await updateShipmentStatusRequest(shipmentId, 'Delivered');
      setShipmentMessage('Shipment marked as delivered.');
      await loadShipments();
    } catch (error) {
      setShipmentError(getErrorMessage(error));
    } finally {
      setUpdatingShipmentId('');
    }
  }, [loadShipments]);

  return (
    <section className="dashboard">
      <RealtimeToast message={notification} onDismiss={clearNotification} />
      <div className="dashboard-header">
        <p className="eyebrow">Operations overview</p>
        <h1>Hello, {user.username}</h1>
        <p>Your signed cookie session is active. The access token remains unavailable to JavaScript.</p>
        <RealtimeStatus connectionError={connectionError} isConnected={isConnected} />
      </div>
      <div className="stats-grid">
        {stats.map((stat) => (
          <article className="stat-card" key={stat.label}>
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
          </article>
        ))}
      </div>
      <section className="shipment-workspace">
        <div className="shipment-header">
          <div>
            <p className="eyebrow">Shipment operations</p>
            <h2>{isAdmin ? 'All shipments' : 'Assigned shipments'}</h2>
          </div>
          <span className="role-badge">{user?.role || 'user'}</span>
        </div>
        {isAdmin && (
          <form className="shipment-form" onSubmit={handleCreateShipment}>
            <label className="form-field">
              <span>Shipment number</span>
              <input name="shipmentNumber" onChange={handleFormChange} required value={formValues.shipmentNumber} />
            </label>
            <label className="form-field">
              <span>Pickup address</span>
              <input name="pickupAddress" onChange={handleFormChange} required value={formValues.pickupAddress} />
            </label>
            <label className="form-field">
              <span>Delivery address</span>
              <input name="deliveryAddress" onChange={handleFormChange} required value={formValues.deliveryAddress} />
            </label>
            <label className="form-field">
              <span>Assigned driver</span>
              <select name="assignedDriver" onChange={handleFormChange} value={formValues.assignedDriver}>
                <option value="">-- Select a Driver (Optional) --</option>
                {drivers.map((driver) => (
                  <option key={driver._id} value={driver._id}>{driver.username}</option>
                ))}
              </select>
            </label>
            <button className="button button-primary" disabled={submitting} type="submit">
              {submitting ? 'Creating...' : 'Create shipment'}
            </button>
          </form>
        )}
        {shipmentMessage && <p className="shipment-success">{shipmentMessage}</p>}
        {shipmentError && <p className="profile-error">{shipmentError}</p>}
        {shipmentsLoading ? (
          <p>Loading shipments...</p>
        ) : (
          <div className="shipment-table-wrap">
            <table className="shipment-table">
              <thead>
                <tr>
                  <th>Shipment</th>
                  <th>Pickup</th>
                  <th>Delivery</th>
                  <th>Status</th>
                  <th>Driver</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {shipments.map((shipment) => (
                  <tr key={shipment._id}>
                    <td>{shipment.shipmentNumber}</td>
                    <td>{shipment.pickupAddress}</td>
                    <td>{shipment.deliveryAddress}</td>
                    <td><span className="status-pill">{shipment.status}</span></td>
                    <td>{getUserLabel(shipment.assignedDriver)}</td>
                    <td>
                      <DeliveryAction
                        isAdmin={isAdmin}
                        onDeliver={handleMarkDelivered}
                        shipment={shipment}
                        updatingShipmentId={updatingShipmentId}
                      />
                    </td>
                  </tr>
                ))}
                {!shipments.length && (
                  <tr>
                    <td colSpan="6">No shipments visible for this account.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <article className="profile-proof">
        <p className="eyebrow">Protected middleware proof</p>
        <h2>Verified server profile</h2>
        {profileState.isLoading && <p>Checking signed cookie session...</p>}
        {profileState.error && <p className="profile-error">{profileState.error}</p>}
        {profileState.data && (
          <div className="profile-data">
            <p>{profileState.message}</p>
            <dl>
              <div>
                <dt>Verified id</dt>
                <dd>{profileState.data.id}</dd>
              </div>
              <div>
                <dt>Verified role</dt>
                <dd>{profileState.data.role}</dd>
              </div>
            </dl>
          </div>
        )}
      </article>
    </section>
  );
}
